import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Coffee,
  Menu,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Button, applyEditorialPointerCoords } from "@/components/ui/button";
import { useSmartNavbar } from "@/hooks/useSmartNavbar";
import { cn } from "@/lib/utils";

export interface SmartNavbarLink {
  readonly label: string;
  readonly href: string;
}

export interface SmartNavbarProps {
  brand: string;
  links: readonly SmartNavbarLink[];
  activeHref?: string | null;
  ariaLabel: string;
  menuLabel: string;
  closeLabel: string;
  buyCoffeeLabel: string;
  openAppLabel: string;
  onOpenPix: () => void;
  onOpenApp: () => void;
}

const MOBILE_DRAWER_ID = "smart-navbar-mobile-drawer";

export function SmartNavbar({
  brand,
  links,
  activeHref,
  ariaLabel,
  menuLabel,
  closeLabel,
  buyCoffeeLabel,
  openAppLabel,
  onOpenPix,
  onOpenApp,
}: SmartNavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);

  const { isVisible, isElevated, navState } = useSmartNavbar({
    threshold: 8,
    topOffset: 16,
    hideAfter: 72,
    locked: mobileMenuOpen || focusWithin,
  });

  // Close mobile drawer on Escape and return focus to toggle button
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  // Close mobile drawer automatically if viewport widens to desktop
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const media = window.matchMedia("(min-width: 768px)");
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMobileMenuOpen(false);
    };

    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [mobileMenuOpen]);

  const showSurface = isElevated || mobileMenuOpen;

  return (
    <header
      data-navbar-state={navState}
      onFocus={() => setFocusWithin(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setFocusWithin(false);
        }
      }}
      className={cn(
        "fixed inset-x-0 top-0 z-40 w-full pt-[env(safe-area-inset-top,0px)] will-change-transform",
        "transition-[transform,opacity,background-color,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
        isVisible
          ? "translate-y-0 opacity-100"
          : "-translate-y-full opacity-0 pointer-events-none",
        showSurface
          ? "border-b border-foreground/10 bg-[#F4F3F0]/90 backdrop-blur-md shadow-[0_8px_24px_-12px_rgba(11,11,12,0.14)]"
          : "border-b border-transparent bg-transparent shadow-none",
      )}
    >
      {/* Subtle 2px editorial gradient hairline when elevated */}
      <div
        aria-hidden="true"
        className={cn(
          "bg-editorial-gradient h-[2px] w-full transition-opacity duration-300",
          showSurface ? "opacity-100" : "opacity-0",
        )}
      />

      <div className="mx-auto flex h-16 w-full max-w-cinema items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 xl:px-10 2xl:h-[72px] 2xl:px-14 3xl:h-20 3xl:px-20 4xl:px-24">
        {/* Monochrome Brand Mark */}
        <a
          href="#hero"
          onClick={() => setMobileMenuOpen(false)}
          className="flex min-h-[44px] shrink-0 items-center gap-2.5 rounded-md px-1 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span
            aria-hidden="true"
            className="flex items-center gap-0.5 text-[#0B0B0C]"
          >
            <span className="h-3.5 w-1.5 rounded-full bg-current" />
            <span className="h-3.5 w-3.5 rounded-full bg-current" />
          </span>
          <span className="text-sm font-semibold tracking-[-0.03em] text-foreground 2xl:text-[15px]">
            {brand}
          </span>
        </a>

        {/* Desktop Navigation Links */}
        <nav
          role="navigation"
          aria-label={ariaLabel}
          className="hidden items-center gap-1 md:flex 2xl:gap-2"
        >
          {links.map((item) => {
            const isActive = activeHref === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "relative rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring 2xl:px-4 2xl:text-sm",
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span>{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="smart-navbar-active"
                    transition={{
                      type: "spring",
                      stiffness: 420,
                      damping: 36,
                    }}
                    className="bg-editorial-gradient absolute inset-x-3.5 bottom-1 h-[2px] rounded-full"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Desktop Right Actions */}
        <div className="hidden items-center gap-2 md:flex">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 min-h-[36px] gap-1.5"
            onClick={onOpenPix}
          >
            <Coffee className="h-3.5 w-3.5 shrink-0" />
            <span>{buyCoffeeLabel}</span>
          </Button>
          <Button
            type="button"
            size="sm"
            className="h-9 min-h-[36px] gap-1.5"
            onClick={onOpenApp}
          >
            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
            <span>{openAppLabel}</span>
          </Button>
        </div>

        {/* Mobile Header Controls (>= 44x44px touch targets) */}
        <div className="flex items-center gap-1.5 md:hidden">
          <button
            type="button"
            onPointerEnter={applyEditorialPointerCoords}
            onPointerMove={applyEditorialPointerCoords}
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenApp();
            }}
            className="btn-editorial-outline flex min-h-[44px] items-center gap-1.5 rounded-full border border-foreground/15 bg-white/95 px-4 text-xs font-medium text-foreground transition-all duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
            <span>{openAppLabel}</span>
          </button>

          <button
            ref={menuButtonRef}
            type="button"
            onPointerEnter={applyEditorialPointerCoords}
            onPointerMove={applyEditorialPointerCoords}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls={MOBILE_DRAWER_ID}
            aria-label={mobileMenuOpen ? closeLabel : menuLabel}
            className="btn-editorial-primary flex h-11 w-11 items-center justify-center rounded-full bg-[#0B0B0C] text-white transition-all duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            id={MOBILE_DRAWER_ID}
            role="navigation"
            aria-label={ariaLabel}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-foreground/10 bg-[#F4F3F0] shadow-[0_16px_32px_-16px_rgba(11,11,12,0.18)] md:hidden"
          >
            <div className="flex flex-col divide-y divide-foreground/10 px-4 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))]">
              {links.map((item, idx) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[48px] items-center justify-between py-2 text-sm font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="flex items-center gap-3">
                    <span className="font-mono text-[11px] text-[#E85D43]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 text-muted-foreground"
                    aria-hidden="true"
                  />
                </a>
              ))}
              <div className="flex flex-col gap-2 py-4">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full gap-2"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenPix();
                  }}
                >
                  <Coffee className="h-4 w-4" />
                  <span>{buyCoffeeLabel}</span>
                </Button>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
