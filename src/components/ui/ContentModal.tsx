import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import Lenis from "lenis";
import { X } from "lucide-react";
import { useLenis } from "@/components/motion/ScrollContext";
import { Magnetic } from "@/components/ui/Magnetic";
import { cn } from "@/lib/utils";

interface ContentModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  closeLabel: string;
  children: ReactNode;
  maxWidthClass?: string;
}

/**
 * Portaled Editorial Sheet / Modal:
 * - Pauses main Lenis scroll while open
 * - Initializes an isolated Lenis instance on the modal scroll body after 300ms
 * - Spring entrance (`stiffness: 300, damping: 30`) + crisp tween exit (`0.35s`)
 * - Mobile swipe-down dismissal (`drag="y"`) + Escape + backdrop click
 */
export function ContentModal({
  open,
  onClose,
  title,
  description,
  closeLabel,
  children,
  maxWidthClass = "max-w-lg",
}: ContentModalProps) {
  const mainLenis = useLenis();
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const scrollContentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    mainLenis?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    let modalLenis: Lenis | null = null;
    let rafId = 0;
    const prefersReduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const timer = window.setTimeout(() => {
      if (prefersReduced) return;
      const wrapper = scrollContainerRef.current;
      const content = scrollContentRef.current;
      if (!wrapper || !content) return;
      modalLenis = new Lenis({
        wrapper,
        content,
        duration: 1.2,
        wheelMultiplier: 1,
        touchMultiplier: 2,
      });
      const loop = (t: number) => {
        modalLenis?.raf(t);
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    }, 300);

    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(rafId);
      modalLenis?.destroy();
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      mainLenis?.start();
    };
  }, [open, onClose, mainLenis]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 100 || info.velocity.y > 200) {
      onClose();
    }
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="fixed inset-0 z-[9998] flex items-end justify-center p-0 sm:items-center sm:p-4"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            onClick={onClose}
            className="fixed inset-0 bg-black/85 backdrop-blur-xs"
          />

          {/* Sheet */}
          <motion.div
            initial={{ opacity: 0, y: 36, scale: 0.98 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              transition: { type: "spring", damping: 30, stiffness: 300, mass: 1 },
            }}
            exit={{
              opacity: 0,
              y: 28,
              scale: 0.98,
              transition: { duration: 0.4, ease: "easeInOut" },
            }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.2 }}
            onDragEnd={handleDragEnd}
            className={cn(
              "relative z-[9999] flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-2xl border border-foreground/15 bg-white text-foreground shadow-2xl will-change-transform sm:rounded-lg",
              maxWidthClass,
            )}
          >
            {/* Mobile drag handle */}
            <div className="flex justify-center pt-3 sm:hidden" aria-hidden="true">
              <div className="h-1 w-10 rounded-full bg-foreground/20" />
            </div>

            <header className="flex items-start justify-between gap-4 border-b border-foreground/10 px-5 py-4 sm:px-6">
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-semibold tracking-tight text-foreground">
                  {title}
                </h2>
                {description && (
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {description}
                  </p>
                )}
              </div>
              <Magnetic strength={0.25}>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={closeLabel}
                  className="group flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-foreground/15 bg-background text-muted-foreground transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground hover:bg-[#0B0B0C] hover:text-white active:scale-95 focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90" />
                </button>
              </Magnetic>
            </header>

            <div
              ref={scrollContainerRef}
              data-lenis-prevent
              className="flex-1 overflow-y-auto px-5 py-5 pb-safe sm:px-6 sm:py-6"
            >
              <div ref={scrollContentRef}>{children}</div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
