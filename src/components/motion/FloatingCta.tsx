import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Download } from "lucide-react";
import { Magnetic } from "@/components/ui/Magnetic";

interface FloatingCtaProps {
  label: string;
  tooltip: string;
  href: string;
  downloadFilename: string;
}

/**
 * Contextual Floating CTA (`FloatingCta`):
 * - Appears after `scrollY > 500` (`opacity: 0, y: 20 -> 1, 0`)
 * - Hides automatically near the very bottom so it never collides with `BackToTop`
 * - Wrapped in `<Magnetic strength={0.3}>` with a lateral hover tooltip (`x: 10, scale: 0.95 -> 0, 1`, `0.2s`).
 */
export function FloatingCta({ label, tooltip, href, downloadFilename }: FloatingCtaProps) {
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const check = () => {
      const nearBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 180;
      setVisible(window.scrollY > 500 && !nearBottom);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check, { passive: true });
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5"
        >
          <AnimatePresence>
            {hovered && (
              <motion.span
                initial={{ opacity: 0, x: 10, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 8, scale: 0.95 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none hidden rounded-full border border-foreground/10 bg-[#0B0B0C] px-3.5 py-1.5 font-mono text-[11px] font-medium tracking-[0.06em] text-white shadow-lg sm:inline-block"
              >
                {tooltip}
              </motion.span>
            )}
          </AnimatePresence>

          <Magnetic strength={0.3}>
            <a
              href={href}
              download={downloadFilename}
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
              onFocus={() => setHovered(true)}
              onBlur={() => setHovered(false)}
              aria-label={label}
              className="btn-editorial-primary group flex h-12 items-center gap-2 rounded-full bg-[#0B0B0C] px-5 text-xs font-semibold text-white shadow-[0_16px_32px_-10px_rgba(11,11,12,0.38)] transition-all duration-300 hover:-translate-y-0.5 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Download className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
              <span>{label}</span>
            </a>
          </Magnetic>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
