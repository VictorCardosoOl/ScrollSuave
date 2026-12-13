import { motion, useScroll, useSpring } from "motion/react";

/**
 * Fixed 2px reading progress rail at the top of the viewport using
 * the signature coral-rose-violet editorial gradient.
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
      className="bg-editorial-gradient pointer-events-none fixed left-0 right-0 top-0 z-[9990] h-[2px] origin-left"
    />
  );
}
