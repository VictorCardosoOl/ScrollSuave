import { useEffect, useState, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { listen } from '@tauri-apps/api/event';
import {
  MousePointer2,
  Settings,
  Power,
} from 'lucide-react';
import { applyTheme } from '../lib/theme';
import { useSettingsStore } from '@/stores/settingsStore';
import { useForegroundApp } from '@/hooks/useForegroundApp';
import { IS_LINUX } from '@/lib/platform';
import { tauri, type AppSettings } from '@/lib/tauri';
import { Switch } from '@/components/ui/switch';
import { CurrentAppCard } from './tray/CurrentAppCard';
import { ProfilePill } from './tray/ProfilePill';

export function TrayPanel() {
  const { t } = useTranslation();
  const { ctx, loaded: fgLoaded, refresh } = useForegroundApp();

  const settings = useSettingsStore((s) => s.settings);
  const settingsLoading = useSettingsStore((s) => s.loading);
  const load = useSettingsStore((s) => s.load);
  const setAll = useSettingsStore((s) => s.setAll);

  const [enabled, setEnabledState] = useState(false);

  useEffect(() => {
    tauri.getEnabled().then(setEnabledState, () => {
      // ignore
    });
    if (!settings) void load();

    const unlistenEnabled = listen<boolean>('enabled-changed', (event) => {
      setEnabledState(Boolean(event.payload));
    });
    // The tray panel is its own WebView with its own Zustand store; sync it from
    // Rust broadcasts so profile/profile-assignment changes from the Settings
    // window show up immediately (without restarting the app).
    const unlistenSettings = listen<AppSettings>('settings-changed', (event) => {
      if (event.payload) setAll(event.payload);
    });

    return () => {
      void unlistenEnabled.then((u) => u());
      void unlistenSettings.then((u) => u());
    };
  }, [load, setAll]);

  const rootRef = useRef<HTMLDivElement | null>(null);

  // Only start measuring once the content is final — the foreground-app card
  // and profile pill render nothing until their async data arrives, so an
  // earlier measurement would report a too-small height and the panel would
  // grow (and jump) after it's already visible. Gating here means the first
  // size we hand to the native side is the real, final size.
  const contentReady = fgLoaded && !settingsLoading;

  useEffect(() => {
    if (!contentReady) return;
    const el = rootRef.current;
    if (!el) return;
    let lastSentH = 0;
    let lastSentW = 0;
    const sync = (w: number, h: number) => {
      const roundedH = Math.round(h);
      const roundedW = Math.round(w);
      if (roundedH === lastSentH && roundedW === lastSentW) return;
      if (roundedH < 50) return;
      lastSentH = roundedH;
      lastSentW = roundedW;
      void tauri
        .resizeTrayPanel(
          Math.round(roundedW * window.devicePixelRatio),
          Math.round(roundedH * window.devicePixelRatio),
        )
        .catch(() => {
          // ignore
        });
    };
    // ResizeObserver keeps the panel fitted as content changes; the rAF pass
    // below guarantees at least one measurement is reported even if the
    // observer is unavailable, so the native side is never left waiting.
    let obs: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined') {
      obs = new ResizeObserver((entries) => {
        for (const entry of entries) {
          sync(entry.contentRect.width, entry.contentRect.height);
        }
      });
      obs.observe(el);
    }
    requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      sync(rect.width, rect.height);
    });
    return () => obs?.disconnect();
  }, [contentReady]);

  useEffect(() => {
    if (settings) applyTheme(settings.theme);
  }, [settings]);

  const handleSetEnabled = useCallback(async (v: boolean) => {
    setEnabledState(v);
    try {
      await tauri.setEnabled(v);
    } catch (err) {
      setEnabledState(!v);
      console.error("setEnabled failed", err);
    }
  }, []);

  const handleOpenSettings = useCallback(async () => {
    await tauri.closeTrayPanel().catch(() => {
      // ignore
    });
    await tauri.showMainWindow().catch(() => {
      // ignore
    });
  }, []);

  const handleQuit = useCallback(async () => {
    await tauri.closeTrayPanel().catch(() => {
      // ignore
    });
    await tauri.quitApp().catch(() => {
      // ignore
    });
  }, []);

  return (
    <div
      ref={rootRef}
      className="tray-panel-root flex w-[280px] flex-col overflow-hidden bg-[#F4F3F0] text-foreground select-none"
    >
      {/* Top 2px editorial gradient hairline */}
      <div aria-hidden="true" className="bg-editorial-gradient h-[2px] w-full shrink-0" />

      {/* Header */}
      <div className="flex items-center justify-between border-b border-foreground/10 bg-white/80 px-3.5 py-2.5">
        <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[-0.02em] text-foreground">
          <span aria-hidden="true" className="inline-flex items-center gap-0.5 text-[#0B0B0C]">
            <span className="h-3 w-1 rounded-full bg-current" />
            <span className="h-3 w-3 rounded-full bg-current" />
          </span>
          <span>SmoothScroll</span>
        </span>
        <div
          className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] ${
            enabled
              ? 'border-[#0B0B0C]/15 bg-[#0B0B0C] text-white'
              : 'border-foreground/15 bg-white text-muted-foreground'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${enabled ? 'bg-[#E85D43]' : 'bg-foreground/30'}`}
            aria-hidden="true"
          />
          <span>{enabled ? t('tray.status_on') : t('tray.status_off')}</span>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col gap-2.5 p-3">
        {/* Current foreground app */}
        {!IS_LINUX && (
          <div className="flex flex-col gap-2 rounded-lg border border-foreground/10 bg-white/90 p-2.5">
            <CurrentAppCard ctx={ctx} refresh={refresh} />
            <ProfilePill ctx={ctx} />
          </div>
        )}

        {/* Smooth scrolling toggle */}
        <div className="flex items-center justify-between gap-2 rounded-lg border border-foreground/10 bg-white/90 px-3 py-2">
          <div className="flex min-w-0 items-center gap-2 text-xs font-medium text-foreground">
            <MousePointer2 className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <span className="truncate">{t('tray.smooth_scrolling')}</span>
          </div>
          <Switch checked={enabled} onCheckedChange={handleSetEnabled} />
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-1 border-t border-foreground/10 pt-2">
          <button
            type="button"
            onClick={handleOpenSettings}
            className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Settings className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <span className="truncate">{t('tray.open_settings')}</span>
          </button>
          <button
            type="button"
            onClick={handleQuit}
            className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-xs font-medium text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Power className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{t('tray.quit')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default TrayPanel;
