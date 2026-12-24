import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";

interface ArchiveLineProps {
  index?: string;
  label?: string;
  className?: string;
}

/**
 * Scroll-driven editorial hairline divider (`01 ————— LABEL`):
 * Center 1px rule scales `0 -> 1` and fades `0.3 -> 1` as it enters
 * the viewport (`offset: ["start 0.9", "start 0.6"]`).
 */
export function ArchiveLine({ index, label, className = "" }: ArchiveLineProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.9", "start 0.6"],
  });
  const scaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const opacity = useTransform(scrollYProgress, [0, 1], [0.3, 1]);

  return (
    <div
      ref={ref}
      className={`flex items-center gap-3.5 text-[11px] uppercase tracking-[0.16em] text-muted-foreground ${className}`}
    >
      {index && (
        <span className="font-mono font-semibold tabular-nums text-foreground">
          {index}
        </span>
      )}
      <motion.span
        aria-hidden="true"
        style={{ scaleX, opacity }}
        className="h-px flex-1 origin-left bg-foreground/20"
      />
      {label && (
        <span className="font-mono font-medium text-muted-foreground">{label}</span>
      )}
    </div>
  );
}
