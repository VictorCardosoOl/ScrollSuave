import { useRef, type ReactNode } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

interface TiltProps {
  children: ReactNode;
  maxTilt?: number;
  className?: string;
}

/**
 * Subtle macOS-style Frosted Glass Hover Surface (`<Tilt>`):
 * - Restrained micro-tilt (`±2.8°` default) with high-damping spring (`{ damping: 28, stiffness: 220, mass: 0.6 }`)
 * - Gentle `4px` hover lift (`hover:-translate-y-1`), soft ambient shadow, and subtle specular glass reflection.
 */
export function Tilt({ children, maxTilt = 2.8, className }: TiltProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const normX = useMotionValue(0);
  const normY = useMotionValue(0);

  const springCfg = { damping: 28, stiffness: 220, mass: 0.6 };
  const rotateX = useSpring(
    useTransform(normY, [-0.5, 0.5], [maxTilt, -maxTilt]),
    springCfg,
  );
  const rotateY = useSpring(
    useTransform(normX, [-0.5, 0.5], [-maxTilt, maxTilt]),
    springCfg,
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      (!window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    ) {
      return;
    }
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    normX.set((e.clientX - rect.left) / rect.width - 0.5);
    normY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    normX.set(0);
    normY.set(0);
  };

  return (
    <div style={{ perspective: 1200 }} className={cn("h-full w-full", className)}>
      <motion.div
        ref={ref}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="group relative h-full rounded-xl transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-[0_20px_44px_-18px_rgba(11,11,12,0.13)]"
      >
        {/* Subtle macOS frosted-glass inner specular border & top rim highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-xl ring-1 ring-inset ring-white/75 transition-all duration-500 group-hover:ring-white"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-xl bg-gradient-to-tr from-white/0 via-white/50 to-white/0 opacity-0 mix-blend-soft-light transition-opacity duration-700 group-hover:opacity-100"
        />
        {children}
      </motion.div>
    </div>
  );
}
