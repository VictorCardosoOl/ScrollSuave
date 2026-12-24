import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Coffee, SlidersHorizontal, X } from "lucide-react";
import { useLenis } from "./ScrollContext";
import { Magnetic } from "@/components/ui/Magnetic";
import { LANDING_COPY } from "@/lib/landingContent";
import type { SmartNavbarLink } from "@/components/SmartNavbar";

interface LandingDrawerMenuProps {
  open: boolean;
  onClose: () => void;
  brand: string;
  links: readonly SmartNavbarLink[];
  ariaLabel: string;
  closeLabel: string;
  buyCoffeeLabel: string;
  openAppLabel: string;
  onNavigateLink: (href: string, label: string) => void;
  onOpenPix: () => void;
  onOpenApp: () => void;
}

const EASE_CINEMATIC: [number, number, number, number] = [0.76, 0, 0.24, 1];
const EASE_EDITORIAL: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Heavy Luxury 2-Layer Staggered Drawer (`LandingDrawerMenu`):
 * - Backdrop `bg-black/40 backdrop-blur-sm` (`0.5s`)
 * - Layer 1 decorative dark curtain (`#111111`) slides `x: 100% -> 0%` (`0.6s`, `[0.76, 0, 0.24, 1]`)
 * - Layer 2 primary obsidian panel (`#050506`) follows `0.1s` later
 * - Monumental display links (`clamp(2rem, 6vh, 4.5rem)`) inside `overflow-hidden`
 *   with `delay: 0.3 + i * 0.08`, hover indentation (`group-hover:pl-8 md:group-hover:pl-12`, `duration-700`)
 *   and left numeric index reveal (`01`, `02`...).
 */
export function LandingDrawerMenu({
  open,
  onClose,
  brand,
  links,
  ariaLabel,
  closeLabel,
  buyCoffeeLabel,
  openAppLabel,
  onNavigateLink,
  onOpenPix,
  onOpenApp,
}: LandingDrawerMenuProps) {
  const lenis = useLenis();

  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      lenis?.start();
    };
  }, [open, onClose, lenis]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel}
          className="fixed inset-0 z-[9992] flex justify-end"
        >
          {/* Scrim Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
          />

          {/* Layer 1: Decorative Rear Curtain (#111111) */}
          <motion.div
            aria-hidden="true"
            initial={{ x: "100%" }}
            animate={{ x: "0%" }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.6, ease: EASE_CINEMATIC }}
            className="fixed inset-y-0 right-0 z-[9993] w-full max-w-[540px] bg-[#141416] will-change-transform"
          />

          {/* Layer 2: Primary Content Curtain (#050506) staggered +0.1s */}
          <motion.nav
            aria-label={ariaLabel}
            initial={{ x: "100%" }}
            animate={{
              x: "0%",
              transition: { duration: 0.6, delay: 0.1, ease: EASE_CINEMATIC },
            }}
            exit={{
              x: "100%",
              transition: { duration: 0.45, ease: EASE_CINEMATIC },
            }}
            className="relative z-[9994] flex h-full w-full max-w-[520px] flex-col justify-between bg-[#050506] px-6 py-6 text-white shadow-2xl will-change-transform sm:px-10 sm:py-8"
          >
            <div className="bg-editorial-gradient absolute inset-x-0 top-0 h-[2px]" />

            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-5">
              <div className="flex items-center gap-2.5">
                <span aria-hidden="true" className="flex items-center gap-0.5 text-white">
                  <span className="h-3.5 w-1.5 rounded-full bg-current" />
                  <span className="h-3.5 w-3.5 rounded-full bg-current" />
                </span>
                <span className="text-sm font-semibold tracking-[-0.03em] text-white">
                  {brand}
                </span>
              </div>

              <Magnetic strength={0.25}>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={closeLabel}
                  className="group flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-all duration-300 hover:border-white hover:bg-white hover:text-[#050506] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <X className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90" />
                </button>
              </Magnetic>
            </div>

            {/* Monumental Staggered Navigation Links */}
            <div
              data-lenis-prevent
              className="my-auto flex flex-col justify-center gap-2 overflow-y-auto py-8"
            >
              {links.map((item, i) => {
                const indexLabel = String(i + 1).padStart(2, "0");
                return (
                  <div key={item.href} className="overflow-hidden py-1">
                    <motion.a
                      href={item.href}
                      initial={{ y: "100%" }}
                      animate={{
                        y: "0%",
                        transition: {
                          duration: 0.8,
                          delay: 0.3 + i * 0.08,
                          ease: EASE_EDITORIAL,
                        },
                      }}
                      exit={{
                        y: "100%",
                        transition: { duration: 0.28, ease: "easeInOut" },
                      }}
                      onClick={(e) => {
                        e.preventDefault();
                        onClose();
                        window.setTimeout(() => {
                          onNavigateLink(item.href, item.label);
                        }, 260);
                      }}
                      className="group relative flex items-baseline justify-between text-[clamp(2rem,5.6vh,3.85rem)] font-semibold leading-[1.08] tracking-[-0.04em] text-white/35 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:pl-8 hover:text-white focus-visible:pl-8 focus-visible:text-white focus-visible:outline-none md:hover:pl-12"
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 font-mono text-xs font-medium tracking-[0.16em] text-[#E85D43] opacity-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100 group-focus-visible:opacity-100"
                      >
                        {indexLabel}
                      </span>
                      <span>{item.label}</span>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="h-5 w-5 shrink-0 text-white/25 transition-all duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white"
                      />
                    </motion.a>
                  </div>
                );
              })}
            </div>

            {/* Footer Quick Actions */}
            <div className="space-y-4 border-t border-white/10 pt-5 pb-safe">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenPix();
                  }}
                  className="group flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 text-xs font-medium text-white transition-all duration-300 hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/10 active:scale-95"
                >
                  <Coffee className="h-3.5 w-3.5" />
                  <span>{buyCoffeeLabel}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenApp();
                  }}
                  className="group flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-white px-4 text-xs font-semibold text-[#050506] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#F4F3F0] active:scale-95"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>{openAppLabel}</span>
                </button>
              </div>
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">
                <span>{LANDING_COPY.nav.drawerLeftMeta}</span>
                <span>{LANDING_COPY.nav.drawerRightMeta}</span>
              </div>
            </div>
          </motion.nav>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
