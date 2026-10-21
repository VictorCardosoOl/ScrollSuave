import type { AppSettings, EasingMode, EngineTiming } from "@/lib/tauri";

export type PresetKey =
  | "slow"
  | "default"
  | "fast"
  | "snappy"
  | "mac_like"
  | "gsap"
  | "linear";

export interface PresetValues {
  step_size_px: number;
  animation_time_ms: number;
  max_velocity: number;
  acceleration_max: number;
  tail_to_head_ratio?: number;
  animation_easing?: boolean;
  easing_mode?: EasingMode;
  engine_timing?: EngineTiming;
}

export const PRESETS: Record<PresetKey, PresetValues> = {
  slow: {
    step_size_px: 80,
    animation_time_ms: 600,
    max_velocity: 10,
    acceleration_max: 4,
    engine_timing: "windows",
  },
  default: {
    step_size_px: 144,
    animation_time_ms: 220,
    max_velocity: 20,
    acceleration_max: 10,
    engine_timing: "windows",
  },
  fast: {
    step_size_px: 160,
    animation_time_ms: 280,
    max_velocity: 30,
    acceleration_max: 10,
    engine_timing: "windows",
  },
  snappy: {
    step_size_px: 200,
    animation_time_ms: 200,
    max_velocity: 40,
    acceleration_max: 14,
    engine_timing: "windows",
  },
  mac_like: {
    step_size_px: 100,
    animation_time_ms: 500,
    max_velocity: 15,
    acceleration_max: 6,
    engine_timing: "windows",
  },
  gsap: {
    step_size_px: 185,
    animation_time_ms: 680,
    max_velocity: 22,
    acceleration_max: 10,
    tail_to_head_ratio: 5,
    animation_easing: true,
    easing_mode: "ExponentialOut",
    engine_timing: "gsap",
  },
  linear: {
    step_size_px: 120,
    animation_time_ms: 360,
    max_velocity: 5,
    acceleration_max: 1,
    engine_timing: "windows",
  },
};

export const ORDER: PresetKey[] = [
  "slow",
  "default",
  "fast",
  "snappy",
  "mac_like",
  "gsap",
  "linear",
];

export function activePreset(s: AppSettings): PresetKey | null {
  for (const k of ORDER) {
    const p = PRESETS[k];
    if (
      s.step_size_px === p.step_size_px &&
      s.animation_time_ms === p.animation_time_ms &&
      s.max_velocity === p.max_velocity &&
      s.acceleration_max === p.acceleration_max &&
      (p.tail_to_head_ratio === undefined ||
        s.tail_to_head_ratio === p.tail_to_head_ratio) &&
      (p.animation_easing === undefined ||
        s.animation_easing === p.animation_easing) &&
      (p.easing_mode === undefined || s.easing_mode === p.easing_mode) &&
      (p.engine_timing === undefined ||
        s.engine_timing === undefined ||
        s.engine_timing === p.engine_timing)
    ) {
      return k;
    }
  }
  return null;
}
