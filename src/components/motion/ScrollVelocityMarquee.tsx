import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { cn } from "@/lib/utils";

interface ScrollVelocityMarqueeProps {
  items: readonly string[];
  baseVelocity?: number;
  className?: string;
}

function wrapRange(min: number, max: number, v: number): number {
  const rangeSize = max - min;
  return ((((v - min) % rangeSize) + rangeSize) % rangeSize) + min;
}

/**
 * Scroll-Velocity Coupled Editorial Ribbon (`ScrollVelocityMarquee`):
 * - Glides calmly at rest (`baseVelocity`), accelerates organically with the user's
 *   mouse wheel speed, and flips direction smoothly when scrolling up vs down.
 * - Adds a subtle velocity-proportional kinetic italic lean (`skewX` ±3deg)
 *   using pure MotionValues (zero React re-renders).
 */
export function ScrollVelocityMarquee({
  items,
  baseVelocity = -1.6,
  className,
}: ScrollVelocityMarqueeProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 48,
    stiffness: 360,
  });

  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 3.8], {
    clamp: false,
  });
  const skewX = useTransform(smoothVelocity, [-1600, 0, 1600], [3, 0, -3]);
  const x = useTransform(baseX, (v) => `${wrapRange(-50, 0, v)}%`);

  const directionRef = useRef<number>(1);
  const pausedRef = useRef<boolean>(false);

  useAnimationFrame((_, delta) => {
    if (reducedMotion || pausedRef.current) return;
    const dt = Math.min(delta, 48) / 1000;
    const vf = velocityFactor.get();

    if (vf < -0.05) {
      directionRef.current = -1;
    } else if (vf > 0.05) {
      directionRef.current = 1;
    }

    let moveBy = directionRef.current * baseVelocity * dt;
    moveBy += directionRef.current * moveBy * Math.min(Math.abs(vf), 5.5);
    baseX.set(baseX.get() + moveBy);
  });

  if (reducedMotion) {
    return (
      <div
        className={cn(
          "flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-foreground/80 sm:text-sm",
          className,
        )}
      >
        {items.map((item) => (
          <span key={item} className="whitespace-nowrap">
            {item}
          </span>
        ))}
      </div>
    );
  }

  // Duplicate sequence 4x so -50% -> 0% wrap is seamlessly infinite on 2K/4K monitors
  const repeated = [...items, ...items, ...items, ...items];

  return (
    <div
      onMouseEnter={() => {
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        pausedRef.current = false;
      }}
      style={{
        maskImage:
          "linear-gradient(90deg, transparent 0%, black 7%, black 93%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(90deg, transparent 0%, black 7%, black 93%, transparent 100%)",
      }}
      className={cn("relative w-full overflow-hidden py-1", className)}
    >
      <motion.div
        style={{ x, skewX }}
        className="flex w-max items-center gap-8 will-change-transform 2xl:gap-11"
      >
        {repeated.map((app, idx) => (
          <span
            key={`${app}-${idx}`}
            aria-hidden={idx >= items.length ? "true" : undefined}
            className="inline-flex items-center gap-8 whitespace-nowrap text-xs font-medium tracking-[-0.01em] text-foreground/80 transition-colors duration-300 hover:text-foreground sm:text-sm 2xl:gap-11 2xl:text-[15px]"
          >
            <span>{app}</span>
            <span
              aria-hidden="true"
              className="h-1 w-1 rounded-full bg-[#E85D43]/55"
            />
          </span>
        ))}
      </motion.div>
    </div>
  );
}
