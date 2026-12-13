import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLenis } from "./ScrollContext";
import { Magnetic } from "@/components/ui/Magnetic";

/**
 * Contextual floating back-to-top action that appears only when the user
 * nears the bottom of a long settings view.
 */
export function BackToTop() {
  const { t } = useTranslation();
  const lenis = useLenis();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const check = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable < 220) {
        setVisible(false);
        return;
      }
      setVisible(window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 160);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check, { passive: true });
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  const scrollToTop = () => {
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.4 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-5 right-5 z-40"
        >
          <Magnetic strength={0.25}>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label={t("common.back_to_top")}
              className="group flex h-11 w-11 items-center justify-center rounded-md border border-foreground/15 bg-white/95 text-foreground shadow-md backdrop-blur-xs transition-all duration-250 hover:border-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-white active:scale-95 focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowUp className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
            </button>
          </Magnetic>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
