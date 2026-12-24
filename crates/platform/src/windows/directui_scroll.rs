//! Dedicated non-blocking 1-pixel vertical scroll dispatcher for Win32 `DirectUIHWND`
//! panes (Windows File Explorer folder views, Control Panel, Common Item Open/Save dialogs).
//!
//! Why this exists:
//! `DirectUIHWND` ignores sub-120 `WM_MOUSEWHEEL` micro-pulses until its internal
//! accumulator crosses `WHEEL_DELTA` (120), causing coarse 3-line (~123px) jumps and
//! visible stutter when fed a 120–240 Hz smooth-scroll stream. It also ignores synthetic
//! `WM_VSCROLL(SB_THUMBPOSITION / SB_THUMBTRACK)` messages unless an actual scrollbar drag
//! loop is active.
//!
//! Empirical testing on Windows 10/11 `CabinetWClass` (`SHELLDLL_DefView` -> `DirectUIHWND` ->
//! `CtrlNotifySink` -> `ScrollBar`) proved that `IUIAutomationScrollPattern::SetScrollPercent`
//! drives `DirectUIHWND`'s true internal pixel offset (`nPos`) at exact 1-pixel precision.
//!
//! Architecture:
//! - `try_dispatch_vertical` runs on `engine_thread` in `< 3 µs` using a `20 ms` hit-test
//!   cache (`WindowFromPoint` -> ancestor `DirectUIHWND` -> visible vertical `ScrollBar`).
//!   Non-DirectUI windows (Chrome, VS Code, Electron, WinUI, etc.) immediately return `false`
//!   and use normal `SendInput(MOUSEEVENTF_WHEEL)`.
//! - Accepted pulses are deposited into a lock-free/Mutex+Condvar coalescing delta inbox so
//!   `engine_thread` NEVER blocks on cross-process COM RPC calls.
//! - A high-priority MTA COM worker thread (`ss-directui-scroll`) drains accumulated units,
//!   tracks sub-pixel `virtual_pos: f64` anchored to live `GetScrollInfo`, and applies smooth
//!   1-pixel updates via cached `IUIAutomationScrollPattern::SetScrollPercent`.

#![cfg(windows)]

use super::timer::boost_current_thread_priority;
use crate::traits::EmissionContext;
use crate::types::{PlatformError, Result};
use parking_lot::{Condvar, Mutex};
use smoothscroll_core::constants::{BASE_STEP_PX, WHEEL_DELTA};
use std::collections::VecDeque;
use std::mem;
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::{Arc, OnceLock};
use std::thread;
use std::time::{Duration, Instant};
use windows::core::Interface;
use windows::Win32::Foundation::HWND as WinHwnd;
use windows::Win32::System::Com::{
    CoCreateInstance, CoInitializeEx, CoUninitialize, CLSCTX_INPROC_SERVER, COINIT_MULTITHREADED,
};
use windows::Win32::UI::Accessibility::{
    CUIAutomation, IUIAutomation, IUIAutomationScrollPattern, UIA_ScrollPatternId,
    UIA_ScrollPatternNoScroll,
};
use windows_sys::Win32::Foundation::{BOOL, HWND, LPARAM, POINT, RECT};
use windows_sys::Win32::UI::WindowsAndMessaging::{
    EnumChildWindows, GetAncestor, GetClassNameW, GetCursorPos, GetParent, GetScrollInfo,
    GetWindowRect, IsWindow, IsWindowVisible, WindowFromPoint, GA_ROOT, SB_CTL, SCROLLINFO,
    SIF_PAGE, SIF_POS, SIF_RANGE,
};

const HIT_CACHE_TTL: Duration = Duration::from_millis(20);
const REANCHOR_IDLE_THRESHOLD: Duration = Duration::from_millis(180);
const MAX_PARENT_DEPTH: usize = 7;
const MAX_UNSUPPORTED_DUI_CACHE: usize = 32;
/// Standard Windows Explorer smooth scroll ratio: 120 wheel units = 120px (`BASE_STEP_PX`)
/// scaled into `ScrollBar` coordinate units.
const WHEEL_UNITS_TO_PIXELS: f64 = BASE_STEP_PX / (WHEEL_DELTA as f64);

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
struct DirectUiTarget {
    dui_hwnd: isize,
    sb_hwnd: isize,
    root_hwnd: isize,
}

struct HitCache {
    last_hit_hwnd: isize,
    checked_at: Option<Instant>,
    resolved: Option<DirectUiTarget>,
    unsupported_dui: VecDeque<isize>,
}

impl HitCache {
    fn new() -> Self {
        Self {
            last_hit_hwnd: 0,
            checked_at: None,
            resolved: None,
            unsupported_dui: VecDeque::with_capacity(MAX_UNSUPPORTED_DUI_CACHE),
        }
    }

    fn is_unsupported(&self, dui_hwnd: isize) -> bool {
        self.unsupported_dui.contains(&dui_hwnd)
    }

    fn mark_unsupported(&mut self, dui_hwnd: isize) {
        if !self.unsupported_dui.contains(&dui_hwnd) {
            if self.unsupported_dui.len() >= MAX_UNSUPPORTED_DUI_CACHE {
                self.unsupported_dui.pop_front();
            }
            self.unsupported_dui.push_back(dui_hwnd);
        }
        if self.resolved.is_some_and(|t| t.dui_hwnd == dui_hwnd) {
            self.resolved = None;
        }
    }
}

#[derive(Default)]
struct CoalescingInbox {
    target: Option<DirectUiTarget>,
    pending_units: i32,
    root_owner: Option<isize>,
    axis_generation: u64,
    generation: Option<Arc<AtomicU64>>,
}

struct SharedWorkerState {
    inbox: Mutex<CoalescingInbox>,
    wake: Condvar,
    hit_cache: Mutex<HitCache>,
}

static STATE: OnceLock<std::result::Result<Arc<SharedWorkerState>, String>> = OnceLock::new();

pub struct DirectUiScrollDispatcher;

impl DirectUiScrollDispatcher {
    pub fn initialize() -> Result<()> {
        STATE
            .get_or_init(spawn_worker)
            .as_ref()
            .map(|_| ())
            .map_err(|err| PlatformError::Os(format!("DirectUI scroll worker unavailable: {err}")))
    }

    /// Fast non-blocking path called by `WindowsWheelEmitter` for unmodified continuous
    /// vertical wheel pulses. Returns `true` when the cursor is over a scrollable Win32
    /// `DirectUIHWND` pane and the delta has been queued for 1-pixel UIAutomation scrolling;
    /// returns `false` for all other windows so `SendInput` handles them immediately.
    pub fn try_dispatch_vertical(units: i32, context: &EmissionContext) -> bool {
        if units == 0 {
            return false;
        }
        let Ok(state) = STATE.get_or_init(spawn_worker).as_ref() else {
            return false;
        };

        let Some(target) = resolve_target_under_cursor(&state.hit_cache) else {
            return false;
        };

        if let Some(expected_root) = context.root_owner {
            if expected_root != 0 && target.root_hwnd != 0 && expected_root != target.root_hwnd {
                return false;
            }
        }

        {
            let mut inbox = state.inbox.lock();
            let same_stream = inbox.target == Some(target)
                && inbox.axis_generation == context.axis_generation;
            if same_stream {
                inbox.pending_units = inbox.pending_units.saturating_add(units);
            } else {
                inbox.target = Some(target);
                inbox.pending_units = units;
                inbox.root_owner = context.root_owner;
                inbox.axis_generation = context.axis_generation;
                inbox.generation = Some(context.generation.clone());
            }
        }
        state.wake.notify_one();
        true
    }
}

fn spawn_worker() -> std::result::Result<Arc<SharedWorkerState>, String> {
    let state = Arc::new(SharedWorkerState {
        inbox: Mutex::new(CoalescingInbox::default()),
        wake: Condvar::new(),
        hit_cache: Mutex::new(HitCache::new()),
    });
    let worker_state = Arc::clone(&state);
    thread::Builder::new()
        .name("ss-directui-scroll".into())
        .spawn(move || worker_loop(worker_state))
        .map_err(|err| err.to_string())?;
    Ok(state)
}

struct ScrollBarMetrics {
    min_pos: i32,
    max_pos: i32,
    page: i32,
    current_pos: i32,
    pixel_height: i32,
}

fn read_vertical_scrollbar_metrics(sb_hwnd: HWND) -> Option<ScrollBarMetrics> {
    unsafe {
        if sb_hwnd.is_null() || IsWindow(sb_hwnd) == 0 || IsWindowVisible(sb_hwnd) == 0 {
            return None;
        }
        let mut rect = RECT {
            left: 0,
            top: 0,
            right: 0,
            bottom: 0,
        };
        if GetWindowRect(sb_hwnd, &mut rect) == 0 {
            return None;
        }
        let width = rect.right - rect.left;
        let height = rect.bottom - rect.top;
        if height <= width || height <= 16 {
            return None;
        }

        let mut si = SCROLLINFO {
            cbSize: mem::size_of::<SCROLLINFO>() as u32,
            fMask: SIF_RANGE | SIF_PAGE | SIF_POS,
            nMin: 0,
            nMax: 0,
            nPage: 0,
            nPos: 0,
            nTrackPos: 0,
        };
        if GetScrollInfo(sb_hwnd, SB_CTL, &mut si) == 0 {
            return None;
        }
        let page = (si.nPage as i32).max(1);
        let max_pos = si.nMax - page + 1;
        if max_pos <= si.nMin {
            return None;
        }
        Some(ScrollBarMetrics {
            min_pos: si.nMin,
            max_pos,
            page,
            current_pos: si.nPos.clamp(si.nMin, max_pos),
            pixel_height: height,
        })
    }
}

fn resolve_target_under_cursor(cache_lock: &Mutex<HitCache>) -> Option<DirectUiTarget> {
    let mut pt = POINT { x: 0, y: 0 };
    if unsafe { GetCursorPos(&mut pt) } == 0 {
        return None;
    }
    let hit = unsafe { WindowFromPoint(pt) };
    if hit.is_null() {
        return None;
    }
    let hit_id = hit as isize;
    let now = Instant::now();

    {
        let cache = cache_lock.lock();
        if cache.last_hit_hwnd == hit_id
            && cache
                .checked_at
                .is_some_and(|t| now.saturating_duration_since(t) <= HIT_CACHE_TTL)
        {
            if let Some(target) = cache.resolved {
                // Fast validation that the vertical scrollbar is still scrollable
                if read_vertical_scrollbar_metrics(target.sb_hwnd as HWND).is_some() {
                    return Some(target);
                }
            } else {
                return None;
            }
        }
    }

    let probed = probe_directui_hierarchy(hit, cache_lock);
    {
        let mut cache = cache_lock.lock();
        cache.last_hit_hwnd = hit_id;
        cache.checked_at = Some(now);
        cache.resolved = probed;
    }
    probed
}

struct DirectUiScrollbarSearch {
    dui_hwnd: HWND,
    best_sb: Option<(HWND, i32)>,
}

unsafe extern "system" fn find_owned_vertical_scrollbar(hwnd: HWND, l_param: LPARAM) -> BOOL {
    let ctx = &mut *(l_param as *mut DirectUiScrollbarSearch);
    if IsWindowVisible(hwnd) == 0 || !window_class_equals_ignore_case(hwnd, "ScrollBar") {
        return 1;
    }
    // Must be directly owned by `dui_hwnd` or one `CtrlNotifySink` wrapper below `dui_hwnd`
    // so an outer `DirectUIHWND` never steals an inner pane's scrollbar.
    let parent = GetParent(hwnd);
    if parent.is_null() {
        return 1;
    }
    let direct_or_sink_child = parent == ctx.dui_hwnd || GetParent(parent) == ctx.dui_hwnd;
    if !direct_or_sink_child {
        return 1;
    }

    if let Some(metrics) = read_vertical_scrollbar_metrics(hwnd) {
        let replace = match ctx.best_sb {
            None => true,
            Some((_, best_height)) => metrics.pixel_height > best_height,
        };
        if replace {
            ctx.best_sb = Some((hwnd, metrics.pixel_height));
        }
    }
    1
}

unsafe fn window_class_equals_ignore_case(hwnd: HWND, expected: &str) -> bool {
    let mut buf = [0u16; 64];
    let len = GetClassNameW(hwnd, buf.as_mut_ptr(), buf.len() as i32);
    if len <= 0 || (len as usize) != expected.len() {
        return false;
    }
    buf[..len as usize]
        .iter()
        .zip(expected.bytes())
        .all(|(&u, b)| u <= 0x7F && (u as u8).eq_ignore_ascii_case(&b))
}

fn probe_directui_hierarchy(hit: HWND, cache_lock: &Mutex<HitCache>) -> Option<DirectUiTarget> {
    unsafe {
        let root = GetAncestor(hit, GA_ROOT);
        let root_id = if root.is_null() { 0 } else { root as isize };

        let mut cur = hit;
        for _ in 0..MAX_PARENT_DEPTH {
            if cur.is_null() {
                break;
            }
            if window_class_equals_ignore_case(cur, "DirectUIHWND") {
                let dui_id = cur as isize;
                let unsupported = cache_lock.lock().is_unsupported(dui_id);
                if !unsupported {
                    let mut search = DirectUiScrollbarSearch {
                        dui_hwnd: cur,
                        best_sb: None,
                    };
                    EnumChildWindows(
                        cur,
                        Some(find_owned_vertical_scrollbar),
                        &mut search as *mut DirectUiScrollbarSearch as LPARAM,
                    );
                    if let Some((sb_hwnd, _)) = search.best_sb {
                        return Some(DirectUiTarget {
                            dui_hwnd: dui_id,
                            sb_hwnd: sb_hwnd as isize,
                            root_hwnd: root_id,
                        });
                    }
                }
            }
            if cur == root {
                break;
            }
            cur = GetParent(cur);
        }
    }
    None
}

/// Compute `ScrollBar` logical units per pixel so both pixel-indexed views
/// (Icons / Tiles / Content, where `nPage == viewport_height_px`) and row-indexed
/// views (classic Details list modes where `nPage == visible_rows`) scroll at the
/// exact configured pixel speed without jumping an entire screen at a time.
fn compute_units_per_pixel(page: i32, pixel_height: i32) -> f64 {
    let safe_height = pixel_height.max(1);
    if page < (safe_height / 4).max(1) {
        (page.max(1) as f64) / (safe_height as f64)
    } else {
        1.0
    }
}

/// Convert virtual position in `[min_pos, max_pos]` to UIAutomation percentage `[0.0, 100.0]`.
fn virtual_pos_to_percent(virtual_pos: f64, min_pos: i32, max_pos: i32) -> f64 {
    let span = (max_pos - min_pos) as f64;
    if span <= 0.0 {
        return 0.0;
    }
    (((virtual_pos - min_pos as f64) / span) * 100.0).clamp(0.0, 100.0)
}

struct CachedScrollPattern {
    dui_hwnd: isize,
    pattern: IUIAutomationScrollPattern,
}

struct VirtualScrollTracker {
    dui_hwnd: isize,
    virtual_pos: f64,
    last_written_pos: i32,
    last_step_at: Option<Instant>,
}

impl VirtualScrollTracker {
    fn new() -> Self {
        Self {
            dui_hwnd: 0,
            virtual_pos: 0.0,
            last_written_pos: 0,
            last_step_at: None,
        }
    }

    fn advance(
        &mut self,
        dui_hwnd: isize,
        metrics: &ScrollBarMetrics,
        drained_units: i32,
        now: Instant,
    ) -> f64 {
        let idle_expired = self
            .last_step_at
            .is_none_or(|t| now.saturating_duration_since(t) > REANCHOR_IDLE_THRESHOLD);
        let externally_moved = (metrics.current_pos - self.last_written_pos).abs() > 2;

        if self.dui_hwnd != dui_hwnd || idle_expired || externally_moved {
            self.dui_hwnd = dui_hwnd;
            self.virtual_pos = metrics.current_pos as f64;
        }

        let units_per_px = compute_units_per_pixel(metrics.page, metrics.pixel_height);
        let delta_px = (drained_units as f64) * WHEEL_UNITS_TO_PIXELS;
        // Wheel UP (+units) scrolls toward top (smaller `nPos`); Wheel DOWN (-units) increases `nPos`.
        let delta_pos = -delta_px * units_per_px;

        self.virtual_pos =
            (self.virtual_pos + delta_pos).clamp(metrics.min_pos as f64, metrics.max_pos as f64);
        self.last_step_at = Some(now);
        self.virtual_pos
    }
}

fn acquire_scroll_pattern(
    automation: &IUIAutomation,
    cache: &mut Option<CachedScrollPattern>,
    dui_hwnd: isize,
) -> Option<IUIAutomationScrollPattern> {
    if let Some(cached) = cache.as_ref() {
        if cached.dui_hwnd == dui_hwnd {
            return Some(cached.pattern.clone());
        }
    }

    unsafe {
        let element = automation
            .ElementFromHandle(WinHwnd(dui_hwnd as *mut core::ffi::c_void))
            .ok()?;
        let pattern_obj = element.GetCurrentPattern(UIA_ScrollPatternId).ok()?;
        let pattern = pattern_obj.cast::<IUIAutomationScrollPattern>().ok()?;
        let vertically_scrollable = pattern
            .CurrentVerticallyScrollable()
            .is_ok_and(|b| b.as_bool());
        if !vertically_scrollable {
            return None;
        }
        *cache = Some(CachedScrollPattern {
            dui_hwnd,
            pattern: pattern.clone(),
        });
        Some(pattern)
    }
}

fn worker_loop(state: Arc<SharedWorkerState>) {
    boost_current_thread_priority();
    let com_initialized = unsafe { CoInitializeEx(None, COINIT_MULTITHREADED) }.is_ok();
    let automation: Option<IUIAutomation> = if com_initialized {
        unsafe { CoCreateInstance(&CUIAutomation, None, CLSCTX_INPROC_SERVER) }.ok()
    } else {
        None
    };

    let mut cached_pattern: Option<CachedScrollPattern> = None;
    let mut tracker = VirtualScrollTracker::new();

    loop {
        let (target, units, root_owner, axis_generation, generation) = {
            let mut inbox = state.inbox.lock();
            while inbox.pending_units == 0 || inbox.target.is_none() {
                state.wake.wait(&mut inbox);
            }
            let target = inbox.target.expect("checked is_some");
            let units = mem::replace(&mut inbox.pending_units, 0);
            (
                target,
                units,
                inbox.root_owner,
                inbox.axis_generation,
                inbox.generation.clone(),
            )
        };

        if let Some(gen_arc) = generation {
            if gen_arc.load(Ordering::Acquire) != axis_generation {
                continue;
            }
        }
        if let Some(expected_root) = root_owner {
            if expected_root != 0 && target.root_hwnd != 0 && expected_root != target.root_hwnd {
                continue;
            }
        }

        let Some(ref uia) = automation else {
            state.hit_cache.lock().mark_unsupported(target.dui_hwnd);
            continue;
        };

        let Some(metrics) = read_vertical_scrollbar_metrics(target.sb_hwnd as HWND) else {
            continue;
        };

        let Some(pattern) = acquire_scroll_pattern(uia, &mut cached_pattern, target.dui_hwnd)
        else {
            state.hit_cache.lock().mark_unsupported(target.dui_hwnd);
            continue;
        };

        let next_pos = tracker.advance(target.dui_hwnd, &metrics, units, Instant::now());
        let pct = virtual_pos_to_percent(next_pos, metrics.min_pos, metrics.max_pos);

        let call_ok = unsafe { pattern.SetScrollPercent(UIA_ScrollPatternNoScroll, pct) }.is_ok();
        if call_ok {
            // Read actual applied `nPos` so external thumb-drag detection stays exact.
            tracker.last_written_pos = read_vertical_scrollbar_metrics(target.sb_hwnd as HWND)
                .map_or(next_pos.round() as i32, |m| m.current_pos);
        } else {
            cached_pattern = None;
            state.hit_cache.lock().mark_unsupported(target.dui_hwnd);
        }
    }

    #[allow(unreachable_code)]
    {
        drop(cached_pattern);
        drop(automation);
        if com_initialized {
            unsafe { CoUninitialize() };
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn pixel_indexed_scrollbar_uses_one_to_one_scale() {
        // Standard Windows 11 Explorer Icons/Tiles/Details pixel scrollbar:
        // min=0, max=4099, page=2159, height=900px
        let ratio = compute_units_per_pixel(2159, 900);
        assert_eq!(ratio, 1.0);
    }

    #[test]
    fn row_indexed_scrollbar_scales_proportionally_to_viewport_height() {
        // Row-indexed list where 30 rows fill a 600px tall scrollbar:
        // 1px of smooth scroll = 0.05 rows (20px per row)
        let ratio = compute_units_per_pixel(30, 600);
        assert!((ratio - 0.05).abs() < 1e-9);
    }

    #[test]
    fn virtual_position_maps_cleanly_to_uia_percentage_and_preserves_subpixel_steps() {
        let mut tracker = VirtualScrollTracker::new();
        let metrics = ScrollBarMetrics {
            min_pos: 0,
            max_pos: 2000,
            page: 1000,
            current_pos: 1000,
            pixel_height: 800,
        };
        tracker.last_written_pos = 1000;
        let t0 = Instant::now();

        // Scroll down by 5 wheel units (-5px -> +5 nPos)
        let p1 = tracker.advance(0xABCD, &metrics, -5, t0);
        assert!((p1 - 1005.0).abs() < 1e-6);
        assert!((virtual_pos_to_percent(p1, 0, 2000) - 50.25).abs() < 1e-6);

        // Scroll up by 12 wheel units (+12px -> -12 nPos) 8ms later
        tracker.last_written_pos = 1005;
        let metrics_after = ScrollBarMetrics {
            current_pos: 1005,
            ..metrics
        };
        let p2 = tracker.advance(0xABCD, &metrics_after, 12, t0 + Duration::from_millis(8));
        assert!((p2 - 993.0).abs() < 1e-6);
    }

    #[test]
    fn external_thumb_drag_reanchors_virtual_position() {
        let mut tracker = VirtualScrollTracker::new();
        let t0 = Instant::now();
        let initial = ScrollBarMetrics {
            min_pos: 0,
            max_pos: 2000,
            page: 1000,
            current_pos: 500,
            pixel_height: 800,
        };
        tracker.last_written_pos = 500;
        let _ = tracker.advance(0x1234, &initial, -10, t0);
        tracker.last_written_pos = 510;

        // User manually dragged scrollbar thumb to 1400
        let dragged = ScrollBarMetrics {
            current_pos: 1400,
            ..initial
        };
        let after_drag = tracker.advance(0x1234, &dragged, -15, t0 + Duration::from_millis(16));
        assert!((after_drag - 1415.0).abs() < 1e-6);
    }
}
