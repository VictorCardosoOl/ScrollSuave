import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  Coffee,
  Menu,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FlipLink } from "@/components/ui/FlipLink";
import { Magnetic } from "@/components/ui/Magnetic";
import { LandingDrawerMenu } from "@/components/motion/LandingDrawerMenu";
import { useLenis } from "@/components/motion/ScrollContext";
import { useSmartNavbar } from "@/hooks/useSmartNavbar";
import { LANDING_COPY } from "@/lib/landingContent";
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

/**
 * macOS Frosted-Glass Auto-Hiding Smart Navbar (`SmartNavbar`):
 * - Translucent frosted glass surface (`bg-white/72 backdrop-blur-2xl`) with subtle specular hairline
 * - Smooth anchor glides via `lenis.scrollTo(target, { duration: 1.15 })`
 * - Cursor proximity reveal near top edge (`clientY <= 72`)
 */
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
  const lenis = useLenis();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [nearTopEdge, setNearTopEdge] = useState(false);
  const [heroHideThreshold, setHeroHideThreshold] = useState<number>(() =>
    typeof window !== "undefined" ? Math.round(window.innerHeight * 0.78) : 480,
  );
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const updateThreshold = () => {
      setHeroHideThreshold(Math.max(180, Math.round(window.innerHeight * 0.78)));
    };
    updateThreshold();
    window.addEventListener("resize", updateThreshold, { passive: true });
    return () => window.removeEventListener("resize", updateThreshold);
  }, []);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      (typeof window.matchMedia === "function" &&
        !window.matchMedia("(hover: hover) and (pointer: fine)").matches)
    ) {
      return;
    }
    const onMouseMove = (e: MouseEvent) => {
      const shouldReveal = e.clientY <= 72;
      setNearTopEdge((prev) => (prev === shouldReveal ? prev : shouldReveal));
    };
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMouseMove);
  }, []);

  const { isVisible, isElevated, navState } = useSmartNavbar({
    threshold: 8,
    topOffset: 24,
    hideAfter: heroHideThreshold,
    locked: drawerOpen || focusWithin || nearTopEdge,
  });

  const showSurface = isElevated || drawerOpen;

  const scrollToHref = (href: string) => {
    if (typeof document === "undefined") return;
    const id = href.replace(/^#/, "");
    const target = document.getElementById(id);
    if (!target) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (lenis && !prefersReduced) {
      lenis.scrollTo(target, { offset: -24, duration: 1.15 });
    } else {
      target.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
    }
    if (window.history?.replaceState) {
      window.history.replaceState(null, "", `#${id}`);
    }
  };

  const handleAnchorClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (!href.startsWith("#")) return;
    e.preventDefault();
    setDrawerOpen(false);
    scrollToHref(href);
  };

  return (
    <>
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
          "transition-[transform,opacity,background-color,box-shadow,border-color] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
          isVisible
            ? "translate-y-0 opacity-100"
            : "-translate-y-full opacity-0 pointer-events-none",
          showSurface
            ? "border-b border-black/[0.06] bg-white/74 backdrop-blur-2xl shadow-[0_10px_30px_-16px_rgba(11,11,12,0.1)]"
            : "border-b border-transparent bg-transparent shadow-none",
        )}
      >
        <div className="container-custom flex h-16 items-center justify-between gap-4 2xl:h-[72px] 3xl:h-20">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[9999] focus:rounded-full focus:bg-[#0B0B0C] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {LANDING_COPY.nav.skipToContent}
          </a>
          {/* Monochrome Brand Mark */}
          <Magnetic strength={0.16}>
            <a
              href="#hero"
              onClick={(e) => handleAnchorClick(e, "#hero")}
              className="flex min-h-[44px] shrink-0 items-center gap-2.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
          </Magnetic>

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
                  onClick={(e) => handleAnchorClick(e, item.href)}
                  aria-current={isActive ? "location" : undefined}
                  className={cn(
                    "relative rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring 2xl:px-4 2xl:text-sm",
                    isActive
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <FlipLink text={item.label} />
                  {isActive && (
                    <motion.span
                      layoutId="smart-navbar-active"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 38,
                      }}
                      className="bg-editorial-gradient absolute inset-x-3.5 bottom-1 h-[2px] rounded-full"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Right Actions + Mobile/Quick Menu Pill */}
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 md:flex">
              <Magnetic strength={0.18}>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-9 min-h-[36px] gap-1.5 bg-white/80 backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 active:scale-95"
                  onClick={onOpenPix}
                >
                  <Coffee className="h-3.5 w-3.5 shrink-0" />
                  <span>{buyCoffeeLabel}</span>
                </Button>
              </Magnetic>
              <Magnetic strength={0.2}>
                <Button
                  type="button"
                  size="sm"
                  className="h-9 min-h-[36px] gap-1.5 transition-all duration-300 hover:-translate-y-0.5 active:scale-95"
                  onClick={onOpenApp}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
                  <span>{openAppLabel}</span>
                </Button>
              </Magnetic>
            </div>

            <Magnetic strength={0.2}>
              <button
                ref={menuButtonRef}
                type="button"
                onClick={() => setDrawerOpen((prev) => !prev)}
                aria-expanded={drawerOpen}
                aria-label={drawerOpen ? closeLabel : menuLabel}
                className="group flex min-h-[44px] items-center gap-2 rounded-full border border-foreground/12 bg-white/80 pl-3.5 pr-1.5 text-xs font-semibold text-foreground backdrop-blur-xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
              >
                <span className="tracking-[0.04em]">
                  {drawerOpen ? closeLabel : menuLabel}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full bg-[#0B0B0C] text-white transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:bg-white group-hover:text-[#0B0B0C]",
                    drawerOpen && "rotate-90",
                  )}
                >
                  {drawerOpen ? (
                    <X className="h-3.5 w-3.5" />
                  ) : (
                    <Menu className="h-3.5 w-3.5" />
                  )}
                </span>
              </button>
            </Magnetic>
          </div>
        </div>
      </header>

      <LandingDrawerMenu
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          menuButtonRef.current?.focus();
        }}
        brand={brand}
        links={links}
        ariaLabel={ariaLabel}
        closeLabel={closeLabel}
        buyCoffeeLabel={buyCoffeeLabel}
        openAppLabel={openAppLabel}
        onNavigateLink={(href) => scrollToHref(href)}
        onOpenPix={onOpenPix}
        onOpenApp={onOpenApp}
      />
    </>
  );
}
