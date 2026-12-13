import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";

const HAS_MATCH_MEDIA =
  typeof window !== "undefined" && typeof window.matchMedia === "function";

if (HAS_MATCH_MEDIA) {
  gsap.registerPlugin(ScrollTrigger);
}

export type RevealVariant = "translate" | "clip" | "blur" | "chars";

interface RevealProps {
  children: ReactNode;
  variant?: RevealVariant;
  /** Delay in milliseconds */
  delay?: number;
  className?: string;
}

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
          { yPercent: 105, opacity: 0.01 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.75,
            delay: delaySec,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: el,
              start: "top 96%",
              once: true,
            },
          },
        );
        return;
      }

      if (variant === "blur") {
        gsap.fromTo(
          el,
          { opacity: 0, scale: 1.03, filter: "blur(8px)" },
          {
            opacity: 1,
            scale: 1,
            filter: "blur(0px)",
            duration: 0.8,
            delay: delaySec,
            ease: "power3.out",
            clearProps: "transform,opacity,filter",
            scrollTrigger: {
              trigger: el,
              start: "top 96%",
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
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.65,
            delay: delaySec,
            stagger: 0.02,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: el,
              start: "top 96%",
              once: true,
            },
          },
        );
        return;
      }

      gsap.fromTo(
        el,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          delay: delaySec,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 96%",
            once: true,
          },
        },
      );
    }, containerRef);

    return () => ctx.revert();
  }, [variant, delay]);

  if (variant === "clip") {
    return (
      <div ref={containerRef} className={cn("overflow-hidden", className)}>
        <div data-reveal-inner>{children}</div>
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
