import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLenis } from "./ScrollContext";
import { Magnetic } from "@/components/ui/Magnetic";

/**
 * Contextual floating BackToTop button:
 * Appears only near the footer (`scrollY + innerHeight >= scrollHeight - 150`),
 * wrapped in `<Magnetic>` with smooth `lenis.scrollTo(0, { duration: 1.5 })`.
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
      setVisible(
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 150,
      );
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
      lenis.scrollTo(0, { duration: 1.5 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 14 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-5 right-5 z-40"
        >
          <Magnetic strength={0.3}>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label={t("common.back_to_top")}
              className="group flex h-12 w-12 items-center justify-center rounded-full border border-foreground/15 bg-white/95 text-foreground shadow-[0_12px_28px_-10px_rgba(11,11,12,0.22)] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-white active:scale-95 focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowUp className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-1" />
            </button>
          </Magnetic>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
