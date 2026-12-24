import { useCallback, useEffect, useRef } from "react";
import { Mouse, Sparkles } from "lucide-react";
import type { EasingMode } from "@/lib/tauri";

interface ScrollFeelSandboxCopy {
  readonly eyebrow: string;
  readonly simulateBtn: string;
  readonly nativeLabel: string;
  readonly nativeMeta: string;
  readonly smoothLabel: string;
  readonly smoothMeta: string;
  readonly hint: string;
  readonly sampleLines: readonly string[];
}

interface ScrollFeelSandboxProps {
  mode: EasingMode;
  durationMs: number;
  stepPx: number;
  copy: ScrollFeelSandboxCopy;
}

function evaluateEasing(mode: EasingMode, t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  switch (mode) {
    case "Linear":
      return clamped;
    case "ExponentialOut":
      return clamped === 1 ? 1 : 1 - Math.pow(2, -10 * clamped);
    case "QuinticOut":
      return 1 - Math.pow(1 - clamped, 5);
    case "CubicOut":
    default:
      return 1 - Math.pow(1 - clamped, 3);
  }
}

/**
 * Interactive Tactile Wheel Comparison Sandbox (`ScrollFeelSandbox`):
 * - Captures real `wheel` notches inside the card (with `data-lenis-prevent` so page scroll pauses while testing)
 *   or runs a realistic multi-notch wheel burst when clicking "Simular Impulso".
 * - Left pane renders raw stepped Windows scrolling (discrete 3-line jumps).
 * - Right pane interpolates every notch at full refresh rate (120–240 Hz RAF) using the active
 *   preset's `mode`, `durationMs`, and `stepPx` — updating `translate3d` directly on DOM refs (zero re-renders).
 */
export function ScrollFeelSandbox({
  mode,
  durationMs,
  stepPx,
  copy,
}: ScrollFeelSandboxProps) {
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const nativeTrackRef = useRef<HTMLDivElement | null>(null);
  const smoothTrackRef = useRef<HTMLDivElement | null>(null);
  const nativeBarRef = useRef<HTMLDivElement | null>(null);
  const smoothBarRef = useRef<HTMLDivElement | null>(null);

  const paramsRef = useRef({ mode, durationMs, stepPx });
  paramsRef.current = { mode, durationMs, stepPx };

  const stateRef = useRef({
    targetY: 0,
    nativeY: 0,
    smoothStartY: 0,
    smoothCurrentY: 0,
    animStartTime: 0,
    rafId: 0,
    burstTimers: [] as number[],
  });

  const maxOffset = 220;

  const applyTransforms = useCallback((nativeVal: number, smoothVal: number) => {
    if (nativeTrackRef.current) {
      nativeTrackRef.current.style.transform = `translate3d(0, ${-nativeVal}px, 0)`;
    }
    if (smoothTrackRef.current) {
      smoothTrackRef.current.style.transform = `translate3d(0, ${-smoothVal}px, 0)`;
    }
    if (nativeBarRef.current) {
      nativeBarRef.current.style.transform = `scaleY(${Math.max(0.06, nativeVal / maxOffset)})`;
    }
    if (smoothBarRef.current) {
      smoothBarRef.current.style.transform = `scaleY(${Math.max(0.06, smoothVal / maxOffset)})`;
    }
  }, []);

  const pushNotch = useCallback(
    (direction: 1 | -1) => {
      const s = stateRef.current;
      const { durationMs: dur, stepPx: step } = paramsRef.current;

      // Wrap smoothly if hitting end during simulated impulse
      let nextTarget = s.targetY + direction * (step * 0.42);
      if (nextTarget > maxOffset) {
        nextTarget = maxOffset;
      } else if (nextTarget < 0) {
        nextTarget = 0;
      }

      s.targetY = nextTarget;
      // Windows native jumps in coarse quantized steps
      s.nativeY = Math.round(nextTarget / 28) * 28;
      s.smoothStartY = s.smoothCurrentY;
      s.animStartTime = performance.now();

      cancelAnimationFrame(s.rafId);

      const tick = (now: number) => {
        const elapsed = now - s.animStartTime;
        const progress = dur <= 0 ? 1 : Math.min(1, elapsed / dur);
        const eased = evaluateEasing(paramsRef.current.mode, progress);
        s.smoothCurrentY =
          s.smoothStartY + (s.targetY - s.smoothStartY) * eased;

        applyTransforms(s.nativeY, s.smoothCurrentY);

        if (progress < 1) {
          s.rafId = requestAnimationFrame(tick);
        }
      };

      s.rafId = requestAnimationFrame(tick);
    },
    [applyTransforms],
  );

  const simulateImpulse = useCallback(() => {
    const s = stateRef.current;
    s.burstTimers.forEach((id) => window.clearTimeout(id));
    s.burstTimers = [];

    // Decide direction: scroll down unless already near bottom, then scroll back up
    const dir: 1 | -1 = s.targetY >= maxOffset - 40 ? -1 : 1;
    const delays = [0, 55, 115, 185];
    delays.forEach((ms) => {
      const timer = window.setTimeout(() => pushNotch(dir), ms);
      s.burstTimers.push(timer);
    });
  }, [pushNotch]);

  useEffect(() => {
    const arena = arenaRef.current;
    if (!arena) return;

    const onWheel = (e: WheelEvent) => {
      const s = stateRef.current;
      const dir: 1 | -1 = e.deltaY >= 0 ? 1 : -1;
      const atBottom = dir === 1 && s.targetY >= maxOffset;
      const atTop = dir === -1 && s.targetY <= 0;
      if (atBottom || atTop) {
        // Let natural page scroll continue once sandbox reaches boundary
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      pushNotch(dir);
    };

    arena.addEventListener("wheel", onWheel, { passive: false });
    const currentState = stateRef.current;
    return () => {
      arena.removeEventListener("wheel", onWheel);
      cancelAnimationFrame(currentState.rafId);
      currentState.burstTimers.forEach((id) => window.clearTimeout(id));
    };
  }, [pushNotch]);

  const lines = [...copy.sampleLines, ...copy.sampleLines];

  return (
    <div
      ref={arenaRef}
      data-lenis-prevent
      className="space-y-3.5 rounded-lg border border-foreground/10 bg-[#F4F3F0]/80 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-foreground/75">
          <Mouse className="h-3.5 w-3.5 text-[#E85D43]" />
          <span>{copy.eyebrow}</span>
        </div>

        <button
          type="button"
          onClick={simulateImpulse}
          className="group inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-foreground/15 bg-white px-3.5 py-1 text-xs font-medium text-foreground transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Sparkles className="h-3 w-3 text-[#E85D43] transition-colors group-hover:text-white" />
          <span>{copy.simulateBtn}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {/* Left: Raw Stepped Windows Scroll */}
        <div className="relative overflow-hidden rounded-lg border border-foreground/10 bg-white/85 p-3.5">
          <div className="mb-2.5 flex items-center justify-between border-b border-foreground/10 pb-2">
            <span className="text-xs font-semibold text-foreground/75">
              {copy.nativeLabel}
            </span>
            <span className="font-mono text-[10px] text-muted-foreground">
              {copy.nativeMeta}
            </span>
          </div>

          <div className="relative h-28 overflow-hidden pr-2.5">
            <div
              ref={nativeTrackRef}
              className="space-y-2 will-change-transform"
            >
              {lines.map((line, i) => (
                <div
                  key={`native-${i}`}
                  className="truncate rounded bg-[#F4F3F0]/90 px-2.5 py-1.5 font-mono text-[11px] text-foreground/65"
                >
                  {line}
                </div>
              ))}
            </div>

            <div
              aria-hidden="true"
              className="absolute inset-y-0 right-0 w-[3px] overflow-hidden rounded-full bg-foreground/10"
            >
              <div
                ref={nativeBarRef}
                style={{ transform: "scaleY(0.06)" }}
                className="h-full w-full origin-top rounded-full bg-foreground/40"
              />
            </div>
          </div>
        </div>

        {/* Right: Active SmoothScroll Interpolated Physics */}
        <div className="relative overflow-hidden rounded-lg border border-foreground/15 bg-white p-3.5 shadow-[0_10px_24px_-14px_rgba(11,11,12,0.16)]">
          <div className="bg-editorial-gradient absolute inset-x-0 top-0 h-[2px]" />
          <div className="mb-2.5 flex items-center justify-between border-b border-foreground/10 pb-2">
            <span className="text-xs font-semibold text-foreground">
              {copy.smoothLabel}
            </span>
            <span className="font-mono text-[10px] font-medium text-[#E85D43]">
              {copy.smoothMeta}
            </span>
          </div>

          <div className="relative h-28 overflow-hidden pr-2.5">
            <div
              ref={smoothTrackRef}
              className="space-y-2 will-change-transform"
            >
              {lines.map((line, i) => (
                <div
                  key={`smooth-${i}`}
                  className="truncate rounded bg-[#F4F3F0]/75 px-2.5 py-1.5 font-mono text-[11px] text-foreground/85"
                >
                  {line}
                </div>
              ))}
            </div>

            <div
              aria-hidden="true"
              className="absolute inset-y-0 right-0 w-[3px] overflow-hidden rounded-full bg-foreground/10"
            >
              <div
                ref={smoothBarRef}
                style={{ transform: "scaleY(0.06)" }}
                className="bg-editorial-gradient h-full w-full origin-top rounded-full"
              />
            </div>
          </div>
        </div>
      </div>

      <p className="text-[11px] leading-relaxed text-muted-foreground">
        {copy.hint}
      </p>
    </div>
  );
}
