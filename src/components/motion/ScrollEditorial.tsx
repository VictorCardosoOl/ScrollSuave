import { useMemo, useRef, type ReactNode } from "react";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  computeWordWindow,
  tokenizeHighlightSegments,
  type HighlightSegment,
} from "@/lib/scrollHighlight";
import { cn } from "@/lib/utils";

const EDITORIAL_EASE: readonly [number, number, number, number] = [
  0.22, 1, 0.36, 1,
];

interface ScrollWordProps {
  word: string;
  accent: boolean;
  start: number;
  end: number;
  progress: MotionValue<number>;
  reducedMotion: boolean;
}

function ScrollWord({
  word,
  accent,
  start,
  end,
  progress,
  reducedMotion,
}: ScrollWordProps) {
  const opacity = useTransform(progress, [start, end], [0.16, 1]);
  const y = useTransform(progress, [start, end], [6, 0]);
  const accentReveal = useTransform(progress, [start, end], [0, 1]);

  if (reducedMotion) {
    return (
      <span
        className={cn(
          "inline-block",
          accent && "bg-editorial-gradient bg-clip-text text-transparent",
        )}
      >
        {word}
      </span>
    );
  }

  if (accent) {
    return (
      <motion.span style={{ y }} className="relative inline-block will-change-transform">
        <span className="text-foreground/18">{word}</span>
        <motion.span
          aria-hidden="true"
          style={{ opacity: accentReveal }}
          className="bg-editorial-gradient pointer-events-none absolute inset-0 select-none bg-clip-text text-transparent will-change-[opacity]"
        >
          {word}
        </motion.span>
        <motion.span
          aria-hidden="true"
          style={{ scaleX: accentReveal, opacity: accentReveal }}
          className="bg-editorial-gradient pointer-events-none absolute inset-x-0 -bottom-0.5 h-[2px] origin-left rounded-full will-change-transform"
        />
      </motion.span>
    );
  }

  return (
    <motion.span
      style={{ opacity, y }}
      className="inline-block text-foreground will-change-[transform,opacity]"
    >
      {word}
    </motion.span>
  );
}

interface ScrollHighlightTextProps {
  segments: readonly HighlightSegment[];
  className?: string;
}

/**
 * Sober editorial scroll-reading paragraph: muted archival graphite words
 * smoothly illuminate into deep obsidian ink as the user scrolls, while key
 * accent phrases bloom subtly into the coral-rose-violet editorial gradient.
 */
export function ScrollHighlightText({
  segments,
  className,
}: ScrollHighlightTextProps) {
  const containerRef = useRef<HTMLParagraphElement | null>(null);
  const reducedMotion = Boolean(useReducedMotion());
  const tokens = useMemo(() => tokenizeHighlightSegments(segments), [segments]);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.86", "end 0.44"],
  });

  return (
    <p
      ref={containerRef}
      data-testid="scroll-highlight-text"
      className={cn(
        "flex flex-wrap gap-x-[0.28em] gap-y-[0.14em] text-[clamp(1.5rem,3.4vw,2.75rem)] font-medium leading-[1.22] tracking-[-0.032em]",
        className,
      )}
    >
      {tokens.map((token) => {
        const [start, end] = computeWordWindow(token.index, tokens.length);
        return (
          <ScrollWord
            key={`${token.index}-${token.word}`}
            word={token.word}
            accent={token.accent}
            start={start}
            end={end}
            progress={scrollYProgress}
            reducedMotion={reducedMotion}
          />
        );
      })}
    </p>
  );
}

interface EditorialMaskRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Clean architectural text mask reveal: lifts section titles softly out of an
 * invisible baseline clip as the chapter enters the viewport.
 */
export function EditorialMaskReveal({
  children,
  className,
  delay = 0,
}: EditorialMaskRevealProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = Boolean(useReducedMotion());
  const isInView = useInView(wrapperRef, { once: true, amount: "some" });

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={wrapperRef} className={cn("overflow-hidden pb-1", className)}>
      <motion.div
        initial={{ y: "92%", opacity: 0 }}
        animate={isInView ? { y: "0%", opacity: 1 } : { y: "92%", opacity: 0 }}
        transition={{ duration: 0.72, delay, ease: EDITORIAL_EASE }}
      >
        {children}
      </motion.div>
    </div>
  );
}

interface ScrollHairlineRuleProps {
  className?: string;
}

/**
 * Restrained hairline rule that draws from left to right on scroll with a
 * crisp chromatic tip, anchoring chapters without visual noise.
 */
export function ScrollHairlineRule({ className }: ScrollHairlineRuleProps) {
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <div
      aria-hidden="true"
      className={cn("relative h-px w-full overflow-hidden bg-foreground/10", className)}
    >
      <motion.div
        initial={reducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.85, ease: EDITORIAL_EASE }}
        className="bg-editorial-gradient h-full w-28 origin-left"
      />
    </div>
  );
}

interface EditorialRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Subtle vertical reveal for bento cards and editorial containers.
 */
export function EditorialReveal({
  children,
  className,
  delay = 0,
}: EditorialRevealProps) {
  const reducedMotion = Boolean(useReducedMotion());

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.64, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
