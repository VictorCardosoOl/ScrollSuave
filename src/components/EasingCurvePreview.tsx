import { useId, useMemo } from "react";
import type { EasingMode } from "@/lib/tauri";

interface EasingCurvePreviewProps {
  mode: EasingMode;
  tailToHeadRatio: number;
  enabled: boolean;
  width?: number;
  height?: number;
}

/**
 * Mirror of `compute_easing_fraction` in `crates/core/src/easing.rs`.
 * Stays in lock-step with backend logic.
 */
function fraction(t: number, mode: EasingMode, ratio: number, enabled: boolean): number {
  if (!enabled || mode === "Linear") return Math.min(t, 1);
  const x = Math.min(t, 1);
  switch (mode) {
    case "CubicOut":
      return 1 - Math.pow(1 - x, 3);
    case "QuinticOut":
      return 1 - Math.pow(1 - x, 5);
    case "ExponentialOut":
      return 1 - Math.exp(-(2 + ratio) * x);
    default:
      return x;
  }
}

const SAMPLES = 60;

export function EasingCurvePreview({
  mode,
  tailToHeadRatio,
  enabled,
  width = 240,
  height = 80,
}: EasingCurvePreviewProps) {
  const gradId = useId();
  const path = useMemo(() => {
    const points: string[] = [];
    for (let i = 0; i <= SAMPLES; i++) {
      const t = i / SAMPLES;
      const f = fraction(t, mode, tailToHeadRatio, enabled);
      const x = t * (width - 8) + 4;
      const y = (1 - f) * (height - 8) + 4;
      points.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return points.join(" ");
  }, [mode, tailToHeadRatio, enabled, width, height]);

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`${mode} curve preview`}
      className="h-auto w-full max-w-[280px] rounded-md border border-foreground/15 bg-[#F4F3F0]/70 text-foreground"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#E85D43" />
          <stop offset="52%" stopColor="#D96B96" />
          <stop offset="100%" stopColor="#8A7AE8" />
        </linearGradient>
      </defs>
      <line
        x1={4}
        y1={height - 4}
        x2={width - 4}
        y2={height - 4}
        stroke="currentColor"
        strokeOpacity="0.16"
        strokeWidth="1"
      />
      <line
        x1={4}
        y1={4}
        x2={4}
        y2={height - 4}
        stroke="currentColor"
        strokeOpacity="0.16"
        strokeWidth="1"
      />
      <path
        d={path}
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
