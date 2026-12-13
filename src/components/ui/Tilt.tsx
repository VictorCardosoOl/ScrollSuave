import { useRef, type ReactNode } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

interface TiltProps {
  children: ReactNode;
  maxTilt?: number;
  className?: string;
}

/**
 * Subtle 3D tilt card with soft-light diagonal sheen (`perspective: 1000`,
 * spring `{ damping: 20, stiffness: 200, mass: 0.5 }`).
 * Automatically disabled on touch / reduced-motion devices.
 */
export function Tilt({ children, maxTilt = 4, className }: TiltProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const normX = useMotionValue(0);
  const normY = useMotionValue(0);

  const springCfg = { damping: 20, stiffness: 200, mass: 0.5 };
  const rotateX = useSpring(useTransform(normY, [-0.5, 0.5], [maxTilt, -maxTilt]), springCfg);
  const rotateY = useSpring(useTransform(normX, [-0.5, 0.5], [-maxTilt, maxTilt]), springCfg);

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
    <div style={{ perspective: 1000 }} className={cn("w-full", className)}>
      <motion.div
        ref={ref}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="group relative transition-shadow duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:shadow-[0_20px_40px_-16px_rgba(15,23,42,0.12)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 rounded-2xl bg-gradient-to-tr from-white/0 via-white/60 to-white/0 opacity-0 mix-blend-soft-light transition-opacity duration-700 group-hover:opacity-100"
        />
        {children}
      </motion.div>
    </div>
  );
}
