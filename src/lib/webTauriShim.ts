// Browser-only Tauri v2 IPC shim.
// Activates ONLY when running outside the Tauri desktop shell (i.e. when
// `window.__TAURI_INTERNALS__` is absent, such as in Vite web preview).
// Keeps all settings, profiles, and game mode entries functional in-browser
// via localStorage so the full UI can be inspected and interacted with.

import type {
  AppSettings,
  DailyStats,
  ForegroundAppContext,
  GameCatalogEntry,
  MonitorInfo,
  OnboardingFeel,
  OnboardingUseCase,
  ProcessInfo,
  ProfileSuggestion,
  ScrollProfile,
} from "./tauri";
import { applyPresetUI } from "@/components/onboarding/presetMatrix";
import { canonicalizeProcessName } from "./utils";

const STORAGE_KEY = "smoothscroll.web.settings.v1";
const APP_VERSION = "1.36.0";

const DEFAULT_GAMES_LIST: string[] = [
  "LeagueOfLegends.exe",
  "VALORANT.exe",
  "csgo.exe",
  "cs2.exe",
  "dota2.exe",
  "ApexLegends.exe",
  "RainbowSix.exe",
  "FortniteClient-Win64-Shipping.exe",
  "PUBG.exe",
  "GTA5.exe",
  "RDR2.exe",
  "eldenring.exe",
  "Cyberpunk2077.exe",
  "witcher3.exe",
  "MinecraftLauncher.exe",
  "javaw.exe",
  "RocketLeague.exe",
  "Overwatch.exe",
  "Overwatch2.exe",
  "WoW.exe",
  "ffxiv_dx11.exe",
  "warframe.exe",
  "factorio.exe",
  "Terraria.exe",
  "StardewValley.exe",
  "ETS2.exe",
  "ats.exe",
  "dishonored2.exe",
];

const SAMPLE_PROCESSES: ProcessInfo[] = [
  { pid: 1024, name: "chrome.exe", window_title: "Google Chrome" },
  { pid: 2048, name: "Code.exe", window_title: "Visual Studio Code" },
  { pid: 3072, name: "Figma.exe", window_title: "Figma" },
  { pid: 4096, name: "Discord.exe", window_title: "Discord" },
  { pid: 5120, name: "Notion.exe", window_title: "Notion" },
];

const SAMPLE_GAME_CATALOG: GameCatalogEntry[] = [
  { exe_name: "steam.exe", display_name: "Steam" },
  { exe_name: "HollowKnight.exe", display_name: "Hollow Knight" },
  { exe_name: "Hades.exe", display_name: "Hades" },
  { exe_name: "Celeste.exe", display_name: "Celeste" },
  { exe_name: "Balatro.exe", display_name: "Balatro" },
];

const SAMPLE_MONITORS: MonitorInfo[] = [
  {
    device_name: "\\\\.\\DISPLAY1",
    friendly_name: "Primary Display (144Hz)",
    rect: { left: 0, top: 0, right: 2560, bottom: 1440 },
  },
];

export function createDefaultSettings(): AppSettings {
  return {
    settings_schema_version: 3,
    enabled: true,
    active_profile: "default",
    step_size_px: 100,
    animation_time_ms: 500,
    animation_time_enabled: true,
    max_velocity: 14,
    acceleration_max: 4,
    tail_to_head_ratio: 3,
    animation_easing: true,
    easing_mode: "CubicOut",
    horizontal_smoothness: false,
    shift_wheel_behavior: "Preserve",
    wheel_output_mode: "SmoothPulses",
    horizontal_invert: false,
    reverse_wheel_direction: false,
    direction_sync_enabled: false,
    start_with_os: true,
    start_minimized: true,
    language: "pt-BR",
    theme: "Light",
    enable_global_hotkey: true,
    hotkey_accelerator: "Ctrl+Alt+S",
    show_tray_icon_state: true,
    excluded_apps: [],
    engine_timing: "legacy",
    profiles: [],
    app_profiles: {},
    game_mode_enabled: true,
    game_mode_known_apps: [...DEFAULT_GAMES_LIST],
    edge_scroll_enabled: false,
    edge_scroll_zone_px: 40,
    edge_scroll_max_notches_per_sec: 5,
    edge_scroll_modifier_required: false,
    edge_scroll_modifier: "Alt",
    touchpad_smoothing_enabled: true,
    touchpad_pixel_multiplier: 1,
    touchpad_acceleration_factor: 1,
    respect_reduce_motion: "Auto",
    modifier_passthrough: {
      ctrl: false,
      alt: false,
      clear_inertia_on_press: false,
    },
    smooth_zoom: false,
    zoom_invert: false,
    zoom_sensitivity: 1,
    onboarding_completed_at: Math.floor(Date.now() / 1000),
    auto_disable_windows_apps: true,
    monitor_profiles: [],
    app_monitor_profiles: [],
    force_enable_all_apps: false,
  };
}

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

type EventCallback = (event: { event: string; id: number; payload: unknown }) => void;

export interface WebTauriBackend {
  invoke: (cmd: string, args?: Record<string, unknown>) => Promise<unknown>;
  transformCallback: (callback?: (payload: unknown) => void, once?: boolean) => number;
  unregisterListener: (event: string, eventId: number) => void;
}

export function createWebTauriBackend(storage?: StorageLike): WebTauriBackend {
  let nextCallbackId = 1;
  let nextEventId = 1;
  const callbacks = new Map<number, { fn: (payload: unknown) => void; once: boolean }>();
  const listeners = new Map<string, Map<number, number>>();

  const loadSettings = (): AppSettings => {
    const defaults = createDefaultSettings();
    if (!storage) return defaults;
    try {
      const raw = storage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw) as Partial<AppSettings>;
      return {
        ...defaults,
        ...parsed,
        modifier_passthrough: {
          ...defaults.modifier_passthrough,
          ...(parsed.modifier_passthrough ?? {}),
        },
        profiles: Array.isArray(parsed.profiles) ? parsed.profiles : defaults.profiles,
        app_profiles:
          parsed.app_profiles && typeof parsed.app_profiles === "object"
            ? parsed.app_profiles
            : defaults.app_profiles,
        game_mode_known_apps: Array.isArray(parsed.game_mode_known_apps)
          ? parsed.game_mode_known_apps
          : defaults.game_mode_known_apps,
        monitor_profiles: Array.isArray(parsed.monitor_profiles)
          ? parsed.monitor_profiles
          : defaults.monitor_profiles,
        app_monitor_profiles: Array.isArray(parsed.app_monitor_profiles)
          ? parsed.app_monitor_profiles
          : defaults.app_monitor_profiles,
      };
    } catch {
      return defaults;
    }
  };

  let settings: AppSettings = loadSettings();

  const persist = () => {
    if (!storage) return;
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore quota/private-mode storage failures
    }
  };

  const emit = (eventName: string, payload: unknown) => {
    const eventMap = listeners.get(eventName);
    if (!eventMap) return;
    for (const [eventId, cbId] of eventMap.entries()) {
      const entry = callbacks.get(cbId);
      if (!entry) continue;
      entry.fn({ event: eventName, id: eventId, payload });
      if (entry.once) {
        callbacks.delete(cbId);
        eventMap.delete(eventId);
      }
    }
  };

  const transformCallback = (callback?: (payload: unknown) => void, once = false): number => {
    const id = nextCallbackId++;
    if (callback) {
      callbacks.set(id, { fn: callback, once });
    }
    return id;
  };

  const unregisterListener = (eventName: string, eventId: number) => {
    const eventMap = listeners.get(eventName);
    if (!eventMap) return;
    const cbId = eventMap.get(eventId);
    eventMap.delete(eventId);
    if (cbId !== undefined) {
      callbacks.delete(cbId);
    }
  };

  const invoke = async (cmd: string, args: Record<string, unknown> = {}): Promise<unknown> => {
    switch (cmd) {
      case "plugin:event|listen": {
        const eventName = String(args.event ?? "");
        const handlerId = Number(args.handler ?? 0);
        const eventId = nextEventId++;
        const eventMap = listeners.get(eventName) ?? new Map<number, number>();
        eventMap.set(eventId, handlerId);
        listeners.set(eventName, eventMap);
        return eventId;
      }
      case "plugin:event|unlisten": {
        unregisterListener(String(args.event ?? ""), Number(args.eventId ?? 0));
        return null;
      }
      case "plugin:updater|check":
        return null;
      case "plugin:shell|open":
      case "plugin:process|restart":
        return null;
      case "plugin:dialog|save":
        return null;

      case "ping":
        return "pong";
      case "get_enabled":
        return settings.enabled;
      case "set_enabled": {
        const enabled = Boolean(args.enabled);
        settings = { ...settings, enabled };
        persist();
        emit("enabled-changed", enabled);
        return null;
      }
      case "get_settings":
        return structuredClone(settings);
      case "get_default_settings":
        return createDefaultSettings();
      case "save_settings": {
        const next = args.settings as AppSettings | undefined;
        if (next) {
          settings = structuredClone(next);
          persist();
        }
        return { hotkey_error: null };
      }
      case "export_settings":
        return String(args.path ?? "smoothscroll-settings.json");

      case "set_hotkey_enabled": {
        settings = { ...settings, enable_global_hotkey: Boolean(args.enabled) };
        persist();
        return null;
      }
      case "set_hotkey_accelerator": {
        settings = { ...settings, hotkey_accelerator: String(args.accelerator ?? settings.hotkey_accelerator) };
        persist();
        return null;
      }
      case "set_autostart": {
        settings = { ...settings, start_with_os: Boolean(args.enabled) };
        persist();
        return null;
      }
      case "change_language": {
        const lang = String(args.lang ?? settings.language);
        settings = { ...settings, language: lang };
        persist();
        emit("language-changed", lang);
        return null;
      }

      case "accessibility_status":
      case "accessibility_request_prompt":
        return true;
      case "app_version":
        return APP_VERSION;
      case "is_trusted_device":
        return false;
      case "open_log_dir":
      case "open_tray_panel":
      case "close_tray_panel":
      case "resize_tray_panel":
      case "resize_for_update":
      case "restore_window_size":
      case "show_main_window":
      case "quit_app":
        return null;

      case "create_profile": {
        const name = String(args.name ?? "Profile").trim() || "Profile";
        const profile: ScrollProfile = {
          id: `profile-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          name,
          step_size_px: settings.step_size_px,
          animation_time_ms: settings.animation_time_ms,
          acceleration_max: settings.acceleration_max,
          tail_to_head_ratio: settings.tail_to_head_ratio,
          animation_easing: settings.animation_easing,
          easing_mode: settings.easing_mode,
          reverse_wheel_direction: settings.reverse_wheel_direction,
          horizontal_smoothness: settings.horizontal_smoothness,
          shift_wheel_behavior: settings.shift_wheel_behavior,
          wheel_output_mode: settings.wheel_output_mode,
          max_velocity: settings.max_velocity,
          smooth_zoom: settings.smooth_zoom,
          zoom_invert: settings.zoom_invert,
          zoom_sensitivity: settings.zoom_sensitivity,
        };
        settings = { ...settings, profiles: [...settings.profiles, profile] };
        persist();
        return structuredClone(profile);
      }
      case "update_profile": {
        const profile = args.profile as ScrollProfile | undefined;
        if (profile) {
          settings = {
            ...settings,
            profiles: settings.profiles.map((p) => (p.id === profile.id ? structuredClone(profile) : p)),
          };
          persist();
        }
        return null;
      }
      case "delete_profile": {
        const profileId = String(args.profileId ?? "");
        settings = {
          ...settings,
          profiles: settings.profiles.filter((p) => p.id !== profileId),
        };
        persist();
        return null;
      }
      case "assign_app_profile": {
        const canonical = canonicalizeProcessName(String(args.processName ?? ""));
        const profileId = (args.profileId as string | null) ?? null;
        const deviceName = (args.deviceName as string | null) ?? null;
        const friendlyName = String(args.friendlyName ?? deviceName ?? "");
        if (deviceName) {
          const rest = settings.app_monitor_profiles.filter(
            (b) => !(b.process_name === canonical && b.device_name === deviceName),
          );
          settings = {
            ...settings,
            app_monitor_profiles:
              profileId === null
                ? rest
                : [
                    ...rest,
                    {
                      process_name: canonical,
                      device_name: deviceName,
                      friendly_name: friendlyName,
                      profile_id: profileId,
                    },
                  ],
          };
        } else {
          const nextMap = { ...settings.app_profiles };
          if (profileId === null) {
            delete nextMap[canonical];
          } else {
            nextMap[canonical] = profileId;
          }
          settings = { ...settings, app_profiles: nextMap };
        }
        persist();
        return null;
      }
      case "unassign_app_profile": {
        const canonical = canonicalizeProcessName(String(args.processName ?? ""));
        const deviceName = (args.deviceName as string | null) ?? null;
        if (deviceName) {
          settings = {
            ...settings,
            app_monitor_profiles: settings.app_monitor_profiles.filter(
              (b) => !(b.process_name === canonical && b.device_name === deviceName),
            ),
          };
        } else {
          const nextMap = { ...settings.app_profiles };
          delete nextMap[canonical];
          settings = { ...settings, app_profiles: nextMap };
        }
        persist();
        return null;
      }
      case "suggest_profile_for_app": {
        const suggestion: ProfileSuggestion = {
          category: "Browser",
          category_label: "Browser",
          preset: {
            kind: "Profile",
            data: {
              id: "suggested-browser",
              name: "Browser Smooth",
              step_size_px: 120,
              animation_time_ms: 320,
              acceleration_max: 6,
              tail_to_head_ratio: 3,
              animation_easing: true,
              easing_mode: "CubicOut",
              reverse_wheel_direction: false,
              horizontal_smoothness: false,
              shift_wheel_behavior: "Preserve",
              wheel_output_mode: "SmoothPulses",
              max_velocity: 18,
              smooth_zoom: false,
              zoom_invert: false,
              zoom_sensitivity: 1,
            },
          },
        };
        return suggestion;
      }

      case "list_running_processes":
        return SAMPLE_PROCESSES;
      case "list_monitors":
        return SAMPLE_MONITORS;

      case "add_known_game": {
        const name = String(args.name ?? "").trim();
        if (name && !settings.game_mode_known_apps.some((g) => g.toLowerCase() === name.toLowerCase())) {
          settings = { ...settings, game_mode_known_apps: [...settings.game_mode_known_apps, name] };
          persist();
        }
        return null;
      }
      case "remove_known_game": {
        const name = String(args.name ?? "");
        settings = {
          ...settings,
          game_mode_known_apps: settings.game_mode_known_apps.filter((g) => g !== name),
        };
        persist();
        return null;
      }
      case "get_game_mode_status":
        return false;
      case "get_game_catalog":
        return SAMPLE_GAME_CATALOG;
      case "get_known_game_icons":
        return {};
      case "get_input_source":
        return "Wheel";
      case "get_reduce_motion_status":
        return typeof window !== "undefined" && typeof window.matchMedia === "function"
          ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
          : false;
      case "get_foreground_app_context": {
        const ctx: ForegroundAppContext = {
          process_name: "chrome.exe",
          suggested_category: "Browser",
          suggested_category_label: "Browser",
          current_profile_id: null,
          is_excluded: false,
          app_icon_base64: null,
        };
        return ctx;
      }

      case "apply_onboarding_preset": {
        const useCase = (args.useCase as OnboardingUseCase | undefined) ?? "General";
        const feel = (args.feel as OnboardingFeel | undefined) ?? "Balanced";
        settings = {
          ...applyPresetUI(settings, useCase, feel),
          onboarding_completed_at: Math.floor(Date.now() / 1000),
        };
        persist();
        return null;
      }
      case "skip_onboarding": {
        settings = {
          ...settings,
          onboarding_completed_at: Math.floor(Date.now() / 1000),
        };
        persist();
        return null;
      }
      case "reset_onboarding": {
        settings = {
          ...settings,
          step_size_px: 144,
          animation_time_ms: 220,
          max_velocity: 20,
          acceleration_max: 10,
          onboarding_completed_at: null,
        };
        persist();
        return null;
      }
      case "get_daily_stats": {
        const stats: DailyStats = {
          date: new Date().toISOString().slice(0, 10),
          total_scroll_distance_px: 0,
          total_notches: 0,
          active_time_ms: 0,
          app_distances: {},
          profile_switches: 0,
          peak_velocity: 0,
        };
        return stats;
      }
      default:
        return null;
    }
  };

  return {
    invoke,
    transformCallback: transformCallback as (callback?: EventCallback, once?: boolean) => number,
    unregisterListener,
  };
}

interface TauriWindowGlobals {
  __TAURI_INTERNALS__?: {
    invoke: (cmd: string, args?: Record<string, unknown>) => Promise<unknown>;
    transformCallback: (callback?: (payload: unknown) => void, once?: boolean) => number;
    metadata: {
      currentWindow: { label: string };
      currentWebview: { label: string; windowLabel: string };
    };
  };
  __TAURI_EVENT_PLUGIN_INTERNALS__?: {
    unregisterListener: (event: string, eventId: number) => void;
  };
  __SMOOTHSCROLL_WEB__?: boolean;
}

export function installWebTauriShim(): void {
  if (typeof window === "undefined") return;
  const win = window as unknown as TauriWindowGlobals;
  if (win.__TAURI_INTERNALS__) return;

  const backend = createWebTauriBackend(window.localStorage);

  win.__SMOOTHSCROLL_WEB__ = true;
  win.__TAURI_INTERNALS__ = {
    invoke: backend.invoke,
    transformCallback: backend.transformCallback,
    metadata: {
      currentWindow: { label: "main" },
      currentWebview: { label: "main", windowLabel: "main" },
    },
  };

  win.__TAURI_EVENT_PLUGIN_INTERNALS__ = {
    unregisterListener: backend.unregisterListener,
  };
}
