// Pure-TypeScript smooth scroll preview engine matching the Rust WASM WasmEngine API.
// Used when the gitignored `src/lib/engine-wasm/` wasm-pack bundle is not present
// (for example, in web preview / Node.js environments without Rust/wasm-pack).

import type { AppSettings, EasingMode } from "./tauri";

interface EngineSettings {
  step_size_px: number;
  animation_time_ms: number;
  animation_time_enabled: boolean;
  acceleration_max: number;
  max_velocity: number;
  tail_to_head_ratio: number;
  animation_easing: boolean;
  easing_mode: EasingMode;
  reverse_wheel_direction: boolean;
}

interface AxisState {
  remaining: number;
  elapsed: number;
  duration: number;
  total: number;
  emitted: number;
  lastWheelMs: number;
  streak: number;
}

const DEFAULT_ENGINE_SETTINGS: EngineSettings = {
  step_size_px: 100,
  animation_time_ms: 500,
  animation_time_enabled: true,
  acceleration_max: 4,
  max_velocity: 14,
  tail_to_head_ratio: 3,
  animation_easing: true,
  easing_mode: "CubicOut",
  reverse_wheel_direction: false,
};

function parseSettings(json: string): EngineSettings {
  try {
    const parsed = JSON.parse(json) as Partial<AppSettings>;
    return {
      step_size_px: typeof parsed.step_size_px === "number" ? parsed.step_size_px : DEFAULT_ENGINE_SETTINGS.step_size_px,
      animation_time_ms:
        typeof parsed.animation_time_ms === "number"
          ? parsed.animation_time_ms
          : DEFAULT_ENGINE_SETTINGS.animation_time_ms,
      animation_time_enabled:
        typeof parsed.animation_time_enabled === "boolean"
          ? parsed.animation_time_enabled
          : DEFAULT_ENGINE_SETTINGS.animation_time_enabled,
      acceleration_max:
        typeof parsed.acceleration_max === "number"
          ? parsed.acceleration_max
          : DEFAULT_ENGINE_SETTINGS.acceleration_max,
      max_velocity:
        typeof parsed.max_velocity === "number" ? parsed.max_velocity : DEFAULT_ENGINE_SETTINGS.max_velocity,
      tail_to_head_ratio:
        typeof parsed.tail_to_head_ratio === "number"
          ? parsed.tail_to_head_ratio
          : DEFAULT_ENGINE_SETTINGS.tail_to_head_ratio,
      animation_easing:
        typeof parsed.animation_easing === "boolean"
          ? parsed.animation_easing
          : DEFAULT_ENGINE_SETTINGS.animation_easing,
      easing_mode: parsed.easing_mode ?? DEFAULT_ENGINE_SETTINGS.easing_mode,
      reverse_wheel_direction:
        typeof parsed.reverse_wheel_direction === "boolean"
          ? parsed.reverse_wheel_direction
          : DEFAULT_ENGINE_SETTINGS.reverse_wheel_direction,
    };
  } catch {
    return { ...DEFAULT_ENGINE_SETTINGS };
  }
}

function easeProgress(t: number, mode: EasingMode, enabled: boolean): number {
  const clamped = Math.max(0, Math.min(1, t));
  if (!enabled || mode === "Linear") return clamped;
  switch (mode) {
    case "CubicOut":
      return 1 - Math.pow(1 - clamped, 3);
    case "QuinticOut":
      return 1 - Math.pow(1 - clamped, 5);
    case "ExponentialOut":
      return clamped >= 1 ? 1 : 1 - Math.pow(2, -10 * clamped);
  }
}

function createAxis(): AxisState {
  return {
    remaining: 0,
    elapsed: 0,
    duration: 0,
    total: 0,
    emitted: 0,
    lastWheelMs: Number.NEGATIVE_INFINITY,
    streak: 1,
  };
}

export class WasmEngine {
  private settings: EngineSettings;
  private vertical: AxisState = createAxis();
  private horizontal: AxisState = createAxis();
  private freed = false;

  constructor(jsonSettings: string) {
    this.settings = parseSettings(jsonSettings);
  }

  update_settings(jsonSettings: string): void {
    if (this.freed) return;
    this.settings = parseSettings(jsonSettings);
  }

  on_wheel(delta: number, nowMs: number): void {
    if (this.freed || delta === 0) return;
    this.register(this.vertical, delta, nowMs);
  }

  on_hwheel(delta: number, nowMs: number): void {
    if (this.freed || delta === 0) return;
    this.register(this.horizontal, delta, nowMs);
  }

  step(dtMs: number): Int32Array {
    if (this.freed) return new Int32Array([0, 0]);
    const clampedDt = Math.max(0, Math.min(dtMs, 100));
    return new Int32Array([
      this.stepAxis(this.vertical, clampedDt),
      this.stepAxis(this.horizontal, clampedDt),
    ]);
  }

  has_pending_work(): boolean {
    if (this.freed) return false;
    return Math.abs(this.vertical.remaining) > 0.5 || Math.abs(this.horizontal.remaining) > 0.5;
  }

  reset(): void {
    this.vertical = createAxis();
    this.horizontal = createAxis();
  }

  free(): void {
    this.freed = true;
    this.reset();
  }

  private register(axis: AxisState, delta: number, nowMs: number): void {
    const sign = this.settings.reverse_wheel_direction ? -1 : 1;
    const directed = delta * sign;

    const gap = nowMs - axis.lastWheelMs;
    const sameDirection = axis.remaining === 0 || Math.sign(directed) === Math.sign(axis.remaining);
    if (sameDirection && gap > 0 && gap < 150) {
      axis.streak = Math.min(this.settings.acceleration_max, axis.streak + 0.35);
    } else {
      axis.streak = 1;
    }
    axis.lastWheelMs = nowMs;

    const stepScale = this.settings.step_size_px / 100;
    const added = directed * stepScale * axis.streak;

    if (!sameDirection) {
      axis.remaining = added;
    } else {
      const cap = Math.max(120, this.settings.max_velocity * 120);
      axis.remaining = Math.max(-cap, Math.min(cap, axis.remaining + added));
    }

    axis.total = axis.remaining;
    axis.emitted = 0;
    axis.elapsed = 0;
    axis.duration = this.settings.animation_time_enabled
      ? Math.max(16, this.settings.animation_time_ms)
      : 16;
  }

  private stepAxis(axis: AxisState, dtMs: number): number {
    if (Math.abs(axis.remaining) < 0.5) {
      axis.remaining = 0;
      axis.total = 0;
      axis.emitted = 0;
      return 0;
    }

    if (!this.settings.animation_time_enabled) {
      const out = Math.round(axis.remaining);
      axis.remaining = 0;
      axis.total = 0;
      axis.emitted = 0;
      return out;
    }

    axis.elapsed += dtMs;
    const progress = axis.duration > 0 ? Math.min(1, axis.elapsed / axis.duration) : 1;
    const eased = easeProgress(progress, this.settings.easing_mode, this.settings.animation_easing);
    const targetEmitted = axis.total * eased;
    const delta = Math.round(targetEmitted - axis.emitted);
    axis.emitted += delta;
    axis.remaining = axis.total - axis.emitted;

    if (progress >= 1) {
      const tail = Math.round(axis.remaining);
      axis.remaining = 0;
      axis.total = 0;
      axis.emitted = 0;
      return delta + tail;
    }

    return delta;
  }
}

export async function ensureWasmReady(): Promise<void> {
  return undefined;
}

export async function createEngine(settingsJson: string): Promise<WasmEngine> {
  return new WasmEngine(settingsJson);
}
