import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";

const HAS_MATCH_MEDIA =
  typeof window !== "undefined" && typeof window.matchMedia === "function";

if (HAS_MATCH_MEDIA) {
  gsap.registerPlugin(ScrollTrigger);
}

export type RevealVariant = "translate" | "clip" | "blur" | "words" | "chars";

interface RevealProps {
  children: ReactNode;
  variant?: RevealVariant;
  /** Delay in milliseconds */
  delay?: number;
  className?: string;
}

/**
 * Apple / macOS-inspired GSAP ScrollTrigger `<Reveal>` primitive:
 * - Zero bounce; smooth exponential deceleration (`expo.out` / `power3.out`, matching `cubic-bezier(0.22, 1, 0.36, 1)`)
 * - Subtle short displacements (`24px–32px`) paired with gentle scale (`0.96 -> 1`)
 * - GPU-only properties (`transform`, `opacity`, `filter`) + strict `prefers-reduced-motion` bypass.
 */
export function Reveal({
  children,
  variant = "translate",
  delay = 0,
  className,
}: RevealProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !HAS_MATCH_MEDIA) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const delaySec = delay / 1000;
    const ctx = gsap.context(() => {
      if (variant === "clip") {
        const inner = el.querySelector("[data-reveal-inner]");
        if (!inner) return;
        gsap.fromTo(
          inner,
          { yPercent: 100, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.85,
            delay: delaySec,
            ease: "expo.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: el,
              start: "top 89%",
              once: true,
            },
          },
        );
        return;
      }

      if (variant === "blur") {
        gsap.fromTo(
          el,
          { opacity: 0, y: 20, scale: 0.965, filter: "blur(6px)" },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            filter: "blur(0px)",
            duration: 0.85,
            delay: delaySec,
            ease: "expo.out",
            clearProps: "transform,opacity,filter",
            scrollTrigger: {
              trigger: el,
              start: "top 89%",
              once: true,
            },
          },
        );
        return;
      }

      if (variant === "words") {
        const words = el.querySelectorAll("[data-reveal-word]");
        if (words.length === 0) return;
        gsap.fromTo(
          words,
          { yPercent: 95, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.75,
            delay: delaySec,
            stagger: 0.045,
            ease: "expo.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: el,
              start: "top 89%",
              once: true,
            },
          },
        );
        return;
      }

      if (variant === "chars") {
        const chars = el.querySelectorAll("[data-reveal-char]");
        if (chars.length === 0) return;
        gsap.fromTo(
          chars,
          { yPercent: 100, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.7,
            delay: delaySec,
            stagger: 0.02,
            ease: "expo.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: el,
              start: "top 89%",
              once: true,
            },
          },
        );
        return;
      }

      // Default Apple subtle reveal: short 28px lift + scale 0.96 -> 1
      gsap.fromTo(
        el,
        { opacity: 0, y: 28, scale: 0.965 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.82,
          delay: delaySec,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            once: true,
          },
        },
      );
    }, containerRef);

    return () => ctx.revert();
  }, [variant, delay]);

  if (variant === "clip") {
    return (
      <div ref={containerRef} className={cn("overflow-hidden pb-1", className)}>
        <div data-reveal-inner>{children}</div>
      </div>
    );
  }

  if (variant === "words" && typeof children === "string") {
    const tokens = children.trim().split(/\s+/);
    return (
      <div ref={containerRef} className={cn("inline-flex flex-wrap gap-x-[0.26em]", className)}>
        {tokens.map((word, index) => (
          <span key={`${word}-${index}`} className="inline-block overflow-hidden pb-0.5">
            <span data-reveal-word className="inline-block">
              {word}
            </span>
          </span>
        ))}
      </div>
    );
  }

  if (variant === "chars" && typeof children === "string") {
    return (
      <div ref={containerRef} className={cn("inline-flex flex-wrap overflow-hidden", className)}>
        {children.split("").map((char, index) => (
          <span
            key={`${char}-${index}`}
            data-reveal-char
            className="inline-block"
          >
            {char === " " ? "\u00A0" : char}
          </span>
        ))}
      </div>
    );
  }

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
