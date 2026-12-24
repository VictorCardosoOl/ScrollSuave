import { motion, useScroll, useSpring } from "motion/react";

/**
 * Fixed 2px reading progress rail at the top of the viewport.
 * Uses `mix-blend-difference` + `bg-white` so it remains crisp across
 * both light paper surfaces and dark monumental sections/drawers.
 */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none fixed left-0 right-0 top-0 z-[9990] h-[2px] origin-left bg-white mix-blend-difference"
    />
  );
}
