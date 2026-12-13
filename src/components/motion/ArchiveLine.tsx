import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";

interface ArchiveLineProps {
  index?: string;
  label?: string;
  className?: string;
}

/**
 * Editorial hairline divider (`01 ————— LABEL` or pure hairline rule) whose
 * center line scales smoothly as it enters the viewport.
 */
export function ArchiveLine({ index, label, className = "" }: ArchiveLineProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.95", "start 0.65"],
  });
  const scaleX = useTransform(scrollYProgress, [0, 1], [0.25, 1]);
  const opacity = useTransform(scrollYProgress, [0, 1], [0.55, 1]);

  return (
    <div
      ref={ref}
      className={`flex items-center gap-3 text-[11px] uppercase tracking-[0.14em] text-muted-foreground ${className}`}
    >
      {index && (
        <span className="font-mono font-semibold tabular-nums text-foreground">
          {index}
        </span>
      )}
      <motion.span
        aria-hidden="true"
        style={{ scaleX, opacity }}
        className="h-px flex-1 origin-left bg-foreground/15"
      />
      {label && (
        <span className="font-mono font-medium text-muted-foreground">{label}</span>
      )}
    </div>
  );
}
