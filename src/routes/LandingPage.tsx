import { lazy, Suspense, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  Coffee,
  Copy,
  Download,
  Mail,
  QrCode,
  SlidersHorizontal,
  Sparkles,
  Terminal,
} from "lucide-react";
import { useCopyFeedback } from "@/hooks/useCopyFeedback";
import { ScrollProvider, useLenis } from "@/components/motion/ScrollContext";
import { GrainBackground } from "@/components/motion/GrainBackground";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { ArchiveLine } from "@/components/motion/ArchiveLine";
import { FloatingCta } from "@/components/motion/FloatingCta";
import { BackToTop } from "@/components/motion/BackToTop";
import { ScrollVelocityMarquee } from "@/components/motion/ScrollVelocityMarquee";
import { ScrollHighlightText } from "@/components/motion/ScrollEditorial";
import { ScrollFeelSandbox } from "@/components/landing/ScrollFeelSandbox";
import { EasingCurvePreview } from "@/components/EasingCurvePreview";
import { SmartNavbar } from "@/components/SmartNavbar";
import { PixSupportModal } from "@/components/settings/PixSupportModal";
import { Button, applyEditorialPointerCoords } from "@/components/ui/button";
import { FlipLink } from "@/components/ui/FlipLink";
import { Magnetic } from "@/components/ui/Magnetic";
import { Reveal } from "@/components/ui/Reveal";
import { Slider } from "@/components/ui/slider";
import { Tilt } from "@/components/ui/Tilt";
import { LANDING_COPY, type LandingPreset } from "@/lib/landingContent";
import {
  CREATOR_EMAIL,
  CREATOR_GITHUB,
  CREATOR_HANDLE,
  CREATOR_INITIALS,
  CREATOR_NAME,
  CREATOR_REPO,
  CREATOR_STUDIO,
  PIX_KEY,
  PIX_RECIPIENT,
} from "@/lib/donate";
import { cn } from "@/lib/utils";
import auraMeshWash from "@/assets/images/aura_mesh_wash_1797104001700.jpg";
import editorialHorizonWave from "@/assets/images/editorial_horizon_wave_1797103984552.jpg";

const HAS_MATCH_MEDIA =
  typeof window !== "undefined" && typeof window.matchMedia === "function";

if (HAS_MATCH_MEDIA) {
  gsap.registerPlugin(ScrollTrigger);
}

// Lazy-loaded below-the-fold sections (preserves instant Hero LCP)
const FeaturesSplitShowcase = lazy(
  () => import("@/components/landing/FeaturesSplitShowcase"),
);
const EditorialFaqAccordion = lazy(
  () => import("@/components/landing/EditorialFaqAccordion"),
);

interface LandingPageProps {
  onOpenApp: () => void;
}

export function LandingPage({ onOpenApp }: LandingPageProps) {
  return (
    <ScrollProvider>
      <LandingContent onOpenApp={onOpenApp} />
    </ScrollProvider>
  );
}

function LandingContent({ onOpenApp }: LandingPageProps) {
  const lenis = useLenis();
  const [pixOpen, setPixOpen] = useState(false);
  const { copied: pixCopied, copy: copyPix } = useCopyFeedback();
  const { copied: emailCopied, copy: copyEmail } = useCopyFeedback();
  const { copied: wingetCopied, copy: copyWinget } = useCopyFeedback();
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const heroRef = useRef<HTMLElement | null>(null);
  const heroCopyColRef = useRef<HTMLDivElement | null>(null);
  const heroMetricsCardRef = useRef<HTMLDivElement | null>(null);
  const pixCardRef = useRef<HTMLDivElement | null>(null);
  const pixMediaRef = useRef<HTMLImageElement | null>(null);
  const finalBandRef = useRef<HTMLElement | null>(null);
  const finalBandMediaRef = useRef<HTMLImageElement | null>(null);
  const footerRef = useRef<HTMLElement | null>(null);
  const footerMediaRef = useRef<HTMLImageElement | null>(null);
  const footerWordmarkRef = useRef<HTMLDivElement | null>(null);

  const reducedMotion = Boolean(useReducedMotion());
  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroAuraY = useTransform(heroScrollProgress, [0, 1], ["0%", "12%"]);
  const heroAuraScale = useTransform(heroScrollProgress, [0, 1], [1, 1.045]);
  const heroCueOpacity = useTransform(heroScrollProgress, [0, 0.22], [1, 0]);

  const [activePreset, setActivePreset] = useState<LandingPreset>(
    LANDING_COPY.lab.presets[0],
  );
  const [durationMs, setDurationMs] = useState<number>(
    LANDING_COPY.lab.presets[0].durationMs,
  );
  const [stepPx, setStepPx] = useState<number>(
    LANDING_COPY.lab.presets[0].stepPx,
  );

  // Track currently visible section for SmartNavbar active indicator
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const ids = LANDING_COPY.nav.links
      .map((l) => l.href.replace(/^#/, ""))
      .filter(Boolean);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(`#${visible[0].target.id}`);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0, 0.2, 0.5] },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // 1) Choreographed Apple/macOS Hero Entrance on Page Load
  useEffect(() => {
    if (!HAS_MATCH_MEDIA || !heroRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

      tl.fromTo(
        "[data-hero-eyebrow]",
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.7, clearProps: "transform,opacity" },
      )
        .fromTo(
          "[data-hero-mask-line]",
          { yPercent: 105, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.92,
            stagger: 0.09,
            clearProps: "transform,opacity",
          },
          "-=0.52",
        )
        .fromTo(
          "[data-hero-stagger]",
          { opacity: 0, y: 24, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.82,
            stagger: 0.09,
            clearProps: "transform,opacity",
          },
          "-=0.62",
        );
    }, heroRef);

    return () => ctx.revert();
  }, []);

  // 2) Subtle Multi-Plane Scroll Parallax (Desktop >= 768px only for 60fps mobile)
  useEffect(() => {
    if (!HAS_MATCH_MEDIA) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", () => {
      const ctx = gsap.context(() => {
        if (heroRef.current && heroCopyColRef.current) {
          gsap.to(heroCopyColRef.current, {
            y: -24,
            ease: "none",
            scrollTrigger: {
              trigger: heroRef.current,
              start: "top top",
              end: "bottom top",
              scrub: 0.8,
            },
          });
        }

        if (heroRef.current && heroMetricsCardRef.current) {
          gsap.to(heroMetricsCardRef.current, {
            y: -44,
            scale: 0.985,
            ease: "none",
            scrollTrigger: {
              trigger: heroRef.current,
              start: "top top",
              end: "bottom top",
              scrub: 0.9,
            },
          });
        }

        if (pixCardRef.current && pixMediaRef.current) {
          gsap.fromTo(
            pixMediaRef.current,
            { yPercent: -6 },
            {
              yPercent: 6,
              ease: "none",
              scrollTrigger: {
                trigger: pixCardRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: 1,
              },
            },
          );
        }

        if (finalBandRef.current && finalBandMediaRef.current) {
          gsap.fromTo(
            finalBandMediaRef.current,
            { yPercent: -8 },
            {
              yPercent: 8,
              ease: "none",
              scrollTrigger: {
                trigger: finalBandRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: 1.1,
              },
            },
          );
        }

        if (footerRef.current && footerMediaRef.current) {
          gsap.fromTo(
            footerMediaRef.current,
            { yPercent: -5 },
            {
              yPercent: 7,
              ease: "none",
              scrollTrigger: {
                trigger: footerRef.current,
                start: "top bottom",
                end: "bottom bottom",
                scrub: 0.9,
              },
            },
          );
        }

        if (footerRef.current && footerWordmarkRef.current) {
          gsap.fromTo(
            footerWordmarkRef.current,
            { yPercent: 6 },
            {
              yPercent: -8,
              ease: "none",
              scrollTrigger: {
                trigger: footerRef.current,
                start: "top bottom",
                end: "bottom bottom",
                scrub: 1.2,
              },
            },
          );
        }
      });
      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  const selectPreset = (preset: LandingPreset) => {
    setActivePreset(preset);
    setDurationMs(preset.durationMs);
    setStepPx(preset.stepPx);
  };

  const handleCopyPix = () => copyPix(PIX_KEY, LANDING_COPY.creator.pixCopiedToast);
  const handleCopyEmail = () => copyEmail(CREATOR_EMAIL, LANDING_COPY.creator.emailCopied);
  const handleCopyWinget = () =>
    copyWinget(LANDING_COPY.install.command, LANDING_COPY.install.copiedToast);

  const scrollToTop = () => {
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.25 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const scrollToManifesto = () => {
    const el = document.getElementById("manifesto");
    if (!el) return;
    if (lenis) {
      lenis.scrollTo(el, { duration: 1.2 });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="main-root relative flex min-h-[100dvh] w-full flex-col bg-background text-foreground">
      <GrainBackground />
      <ScrollProgress />

      {/* Frosted-Glass macOS Auto-Hiding Navbar */}
      <SmartNavbar
        brand={LANDING_COPY.brand}
        links={LANDING_COPY.nav.links}
        activeHref={activeSection}
        ariaLabel={LANDING_COPY.nav.ariaLabel}
        menuLabel={LANDING_COPY.nav.menuLabel}
        closeLabel={LANDING_COPY.nav.closeLabel}
        buyCoffeeLabel={LANDING_COPY.nav.buyCoffee}
        openAppLabel={LANDING_COPY.nav.openApp}
        onOpenPix={() => setPixOpen(true)}
        onOpenApp={onOpenApp}
      />

      <main id="main-content" className="flex-1">
        {/* 01 · FULL-BLEED CINEMA HERO WITH CHOREOGRAPHED MASK LOAD & MULTI-PLANE PARALLAX */}
        <section
          ref={heroRef}
          id="hero"
          className="relative flex min-h-[92dvh] w-full flex-col justify-between overflow-hidden bg-[#F4F3F0]"
        >
          <motion.img
            src={auraMeshWash}
            alt=""
            aria-hidden="true"
            fetchPriority="high"
            decoding="async"
            style={
              reducedMotion
                ? undefined
                : { y: heroAuraY, scale: heroAuraScale }
            }
            className="pointer-events-none absolute -inset-y-12 inset-x-0 h-[120%] w-full object-cover object-[72%_center] opacity-95 select-none will-change-transform sm:object-right"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(105deg, rgba(244,243,240,0.92) 0%, rgba(244,243,240,0.66) 44%, rgba(244,243,240,0.16) 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-32"
            style={{
              background:
                "linear-gradient(180deg, rgba(244,243,240,0) 0%, #F4F3F0 100%)",
            }}
          />

          <div className="container-custom relative z-20 flex flex-1 flex-col justify-between pb-10 pt-28 sm:pb-14 sm:pt-32 lg:pt-36 2xl:pb-16 2xl:pt-44 3xl:pb-20 3xl:pt-52 4xl:pt-56">
            <div className="space-y-10 2xl:space-y-14">
              {/* Eyebrow & Baseline Mask-Revealed Display Headline */}
              <div className="space-y-6 3xl:space-y-8">
                <div
                  data-hero-eyebrow
                  className="flex flex-wrap items-center gap-3"
                >
                  <span className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-foreground/75 2xl:text-xs">
                    {LANDING_COPY.hero.eyebrow}
                  </span>
                  <span aria-hidden="true" className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#E85D43]" />
                    <span className="h-2 w-2 rounded-full bg-[#D96B96]" />
                    <span className="h-2 w-2 rounded-full bg-[#8A7AE8]" />
                  </span>
                </div>

                <h1 className="text-[clamp(2.5rem,5.4vw,6.25rem)] font-semibold leading-[1.03] tracking-[-0.045em] text-foreground">
                  <span className="block overflow-hidden pb-1.5">
                    <span data-hero-mask-line className="inline-block will-change-transform">
                      {LANDING_COPY.hero.titlePrefix}
                    </span>
                  </span>
                  <span className="block overflow-hidden pb-1.5">
                    <span
                      data-hero-mask-line
                      className="inline-block font-normal italic text-foreground will-change-transform"
                    >
                      {LANDING_COPY.hero.titleAccent}
                    </span>
                  </span>
                </h1>
              </div>

              {/* Asymmetric 12-Col Lower Hero Split: Copy + CTAs Left / Frosted-Glass Specs Right */}
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end 2xl:gap-14">
                <div
                  ref={heroCopyColRef}
                  className="space-y-6 will-change-transform lg:col-span-7 2xl:space-y-7"
                >
                  <p
                    data-hero-stagger
                    className="max-w-prose text-base leading-relaxed text-foreground/75 sm:text-lg 2xl:text-xl 2xl:leading-relaxed"
                  >
                    {LANDING_COPY.hero.subtitle}
                  </p>

                  <div
                    data-hero-stagger
                    className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center 2xl:gap-4"
                  >
                    <Magnetic strength={0.2}>
                      <Button
                        asChild
                        size="lg"
                        className="group gap-2 transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] 2xl:px-7"
                      >
                        <a
                          href={CREATOR_REPO}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Download className="h-4 w-4 shrink-0" />
                          <span>{LANDING_COPY.hero.primaryCta}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-75 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        </a>
                      </Button>
                    </Magnetic>

                    <Magnetic strength={0.18}>
                      <Button
                        type="button"
                        variant="outline"
                        size="lg"
                        className="group gap-2 bg-white/80 backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] 2xl:px-7"
                        onClick={onOpenApp}
                      >
                        <SlidersHorizontal className="h-4 w-4 shrink-0" />
                        <span>{LANDING_COPY.hero.secondaryCta}</span>
                        <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                      </Button>
                    </Magnetic>
                  </div>

                  <p
                    data-hero-stagger
                    className="font-mono text-xs text-foreground/60 2xl:text-[13px]"
                  >
                    {LANDING_COPY.hero.trustNote}
                  </p>
                </div>

                {/* Frosted-Glass macOS Metrics Mockup Plate with Subtle Scroll Depth */}
                <div
                  ref={heroMetricsCardRef}
                  data-hero-stagger
                  className="will-change-transform lg:col-span-5"
                >
                  <div className="grid grid-cols-1 gap-6 rounded-2xl border border-white/85 bg-white/70 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_20px_44px_-20px_rgba(11,11,12,0.12)] ring-1 ring-black/[0.06] backdrop-blur-2xl sm:grid-cols-3 2xl:gap-8 2xl:p-8">
                    {LANDING_COPY.manifesto.metrics.map((metric) => (
                      <div key={metric.value} className="space-y-1.5">
                        <div className="font-mono text-xl font-semibold tracking-[-0.03em] text-foreground tabular-nums sm:text-2xl 2xl:text-3xl">
                          {metric.value}
                        </div>
                        <p className="max-w-[20ch] text-xs leading-relaxed text-foreground/70 2xl:text-[13px]">
                          {metric.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Velocity-Coupled Compatible Apps Ribbon + Subtle Trackpad/Wheel Cue */}
            <div className="mt-12 space-y-5 border-t border-foreground/10 pt-6 sm:mt-16 2xl:mt-20 2xl:pt-8">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-10">
                <p className="shrink-0 font-mono text-[11px] uppercase tracking-[0.16em] text-foreground/60 2xl:text-xs">
                  {LANDING_COPY.hero.appsLabel}
                </p>
                <div className="min-w-0 flex-1">
                  <ScrollVelocityMarquee items={LANDING_COPY.hero.apps} />
                </div>
              </div>

              <motion.div
                style={reducedMotion ? undefined : { opacity: heroCueOpacity }}
                className="hidden items-center justify-end pt-1 sm:flex"
              >
                <button
                  type="button"
                  onClick={scrollToManifesto}
                  className="group inline-flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-foreground/60 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span>{LANDING_COPY.hero.scrollCueLabel}</span>
                  <span
                    aria-hidden="true"
                    className="relative flex h-7 w-4 items-start justify-center rounded-full border border-foreground/25 bg-white/50 p-1 backdrop-blur-xs transition-colors group-hover:border-foreground"
                  >
                    <motion.span
                      animate={
                        reducedMotion
                          ? undefined
                          : { y: [0, 9, 0], opacity: [1, 0.35, 1] }
                      }
                      transition={{
                        duration: 2.1,
                        repeat: Infinity,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="bg-editorial-gradient h-1.5 w-1 rounded-full"
                    />
                  </span>
                </button>
              </motion.div>
            </div>
          </div>
        </section>

        {/* 02 · SCROLL-SCRUBBED WORD-BY-WORD ILLUMINATING MANIFESTO */}
        <section
          id="manifesto"
          aria-label={LANDING_COPY.manifesto.eyebrow}
          className="container-custom relative z-20 py-20 sm:py-28 2xl:py-36 3xl:py-44 4xl:py-52"
        >
          <ArchiveLine
            index={LANDING_COPY.manifesto.index}
            label={LANDING_COPY.manifesto.eyebrow}
            className="mb-12 2xl:mb-16"
          />
          <div className="mx-auto max-w-4xl 2xl:max-w-5xl">
            <ScrollHighlightText
              segments={LANDING_COPY.manifesto.segments}
              className="justify-center text-center text-[clamp(1.6rem,3.1vw,3.35rem)] leading-[1.2]"
            />
          </div>
        </section>

        {/* 03 · INTERACTIVE SCROLL PHYSICS LAB */}
        <section
          id="laboratorio"
          className="container-custom relative z-20 scroll-mt-20 py-16 sm:py-24 2xl:py-32 3xl:py-40 4xl:py-48"
        >
          <ArchiveLine
            index={LANDING_COPY.lab.index}
            label={LANDING_COPY.lab.eyebrow}
            className="mb-10 2xl:mb-14"
          />

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12 2xl:gap-16 3xl:gap-20">
            <div className="space-y-5 lg:col-span-5 2xl:space-y-6">
              <Reveal variant="clip">
                <h2 className="heading-display text-foreground">
                  {LANDING_COPY.lab.title}
                </h2>
              </Reveal>
              <Reveal variant="translate" delay={80}>
                <p className="max-w-prose text-sm leading-relaxed text-muted-foreground sm:text-base 2xl:text-lg">
                  {LANDING_COPY.lab.subtitle}
                </p>
              </Reveal>

              <Reveal variant="translate" delay={140}>
                <div className="flex flex-wrap gap-2.5 pt-2">
                  {LANDING_COPY.lab.presets.map((preset) => {
                    const isActive = activePreset.id === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onPointerEnter={applyEditorialPointerCoords}
                        onPointerMove={applyEditorialPointerCoords}
                        onClick={() => selectPreset(preset)}
                        className={cn(
                          "min-h-[40px] rounded-full border px-4 py-2 text-xs font-medium transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 active:scale-[0.98] sm:min-h-[38px] 2xl:px-5 2xl:text-[13px]",
                          isActive
                            ? "btn-editorial-primary border-transparent bg-[#0B0B0C] text-white shadow-[0_4px_12px_-3px_rgba(11,11,12,0.24)]"
                            : "btn-editorial-outline border-black/[0.08] bg-white/80 text-foreground/85 backdrop-blur-md",
                        )}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </Reveal>
            </div>

            {/* Frosted-Glass Physics Workbench */}
            <Reveal variant="blur" delay={110} className="lg:col-span-7">
              <Tilt maxTilt={2}>
                <div className="overflow-hidden rounded-2xl border border-white/85 bg-white/78 shadow-[inset_0_1px_0_rgba(255,255,255,0.94),0_20px_48px_-22px_rgba(11,11,12,0.12)] ring-1 ring-black/[0.06] backdrop-blur-2xl">
                  <div
                    aria-hidden="true"
                    className="bg-editorial-gradient h-[2px] w-full"
                  />
                  <div className="space-y-6 p-6 sm:p-8 2xl:space-y-8 2xl:p-10 3xl:p-12">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="space-y-1">
                        <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground 2xl:text-xs">
                          {LANDING_COPY.lab.curveLabel}
                        </div>
                        <div className="text-base font-semibold text-foreground 2xl:text-xl">
                          {activePreset.label} · {activePreset.mode}
                        </div>
                      </div>
                      <div className="shrink-0">
                        <EasingCurvePreview
                          mode={activePreset.mode}
                          tailToHeadRatio={activePreset.ratio}
                          enabled={true}
                          width={280}
                          height={88}
                        />
                      </div>
                    </div>

                    <div className="space-y-6 rounded-xl border border-black/[0.05] bg-[#F4F3F0]/75 p-5 sm:p-6 2xl:space-y-7 2xl:p-7">
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 text-xs sm:text-sm 2xl:text-base">
                          <span className="font-medium text-foreground">
                            {LANDING_COPY.lab.durationLabel}
                          </span>
                          <span className="font-mono tabular-nums text-muted-foreground">
                            {durationMs}
                            {LANDING_COPY.lab.msUnit}
                          </span>
                        </div>
                        <Slider
                          aria-label={LANDING_COPY.lab.durationLabel}
                          min={80}
                          max={600}
                          step={10}
                          value={[durationMs]}
                          onValueChange={(vals) => setDurationMs(vals[0] ?? 220)}
                        />
                      </div>

                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 text-xs sm:text-sm 2xl:text-base">
                          <span className="font-medium text-foreground">
                            {LANDING_COPY.lab.stepLabel}
                          </span>
                          <span className="font-mono tabular-nums text-muted-foreground">
                            {stepPx}
                            {LANDING_COPY.lab.pxUnit}
                          </span>
                        </div>
                        <Slider
                          aria-label={LANDING_COPY.lab.stepLabel}
                          min={60}
                          max={240}
                          step={4}
                          value={[stepPx]}
                          onValueChange={(vals) => setStepPx(vals[0] ?? 144)}
                        />
                      </div>
                    </div>

                    {/* Live Wheel Physics Comparison Arena */}
                    <ScrollFeelSandbox
                      mode={activePreset.mode}
                      durationMs={durationMs}
                      stepPx={stepPx}
                      copy={LANDING_COPY.lab.sandbox}
                    />

                    <div className="pt-1">
                      <Magnetic strength={0.18}>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="group w-full gap-2 bg-white/85 transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] sm:w-auto"
                          onClick={onOpenApp}
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5" />
                          <span>{LANDING_COPY.lab.openFullSettings}</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                        </Button>
                      </Magnetic>
                    </div>
                  </div>
                </div>
              </Tilt>
            </Reveal>
          </div>
        </section>

        {/* 04 · STICKY SCROLLYTELLING SHOWCASE (scrub: 1) + STAGGERED FROSTED-GLASS CARDS */}
        <Suspense
          fallback={
            <div
              id="recursos"
              className="container-custom min-h-[480px] py-16"
            />
          }
        >
          <FeaturesSplitShowcase
            index={LANDING_COPY.features.index}
            eyebrow={LANDING_COPY.features.eyebrow}
            title={LANDING_COPY.features.title}
            subtitle={LANDING_COPY.features.subtitle}
            items={LANDING_COPY.features.items}
            onOpenApp={onOpenApp}
          />
        </Suspense>

        {/* 05 · CREATOR (VICTOR CARDOSO / BRASIL ARTE) & PIX 11977440146 */}
        <section
          id="criador"
          className="container-custom relative z-20 scroll-mt-20 py-16 sm:py-24 2xl:py-32 3xl:py-40 4xl:py-48"
        >
          <ArchiveLine
            index={LANDING_COPY.creator.index}
            label={LANDING_COPY.creator.eyebrow}
            className="mb-10 2xl:mb-14"
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 2xl:gap-8 3xl:gap-10">
            {/* Creator Dossier */}
            <Reveal variant="translate" className="lg:col-span-6">
              <Tilt maxTilt={2.2}>
                <div className="h-full overflow-hidden rounded-2xl border border-white/85 bg-white/78 shadow-[inset_0_1px_0_rgba(255,255,255,0.94),0_18px_42px_-20px_rgba(11,11,12,0.1)] ring-1 ring-black/[0.06] backdrop-blur-2xl">
                  <div
                    aria-hidden="true"
                    className="bg-editorial-gradient h-[2px] w-full"
                  />
                  <div className="flex h-full flex-col justify-between space-y-6 p-6 sm:p-8 2xl:p-10 3xl:p-12">
                    <div className="space-y-5">
                      <div className="flex items-center gap-4">
                        <div
                          aria-hidden="true"
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#0B0B0C] font-mono text-sm font-semibold tracking-wider text-white transition-transform duration-300 group-hover:scale-105 2xl:h-14 2xl:w-14 2xl:text-base"
                        >
                          {CREATOR_INITIALS}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2">
                            <h2 className="text-lg font-semibold text-foreground 2xl:text-xl">
                              {CREATOR_NAME}
                            </h2>
                            <span
                              aria-hidden="true"
                              className="text-foreground/30"
                            >
                              /
                            </span>
                            <span className="font-mono text-xs font-semibold tracking-[0.12em] text-[#E85D43] 2xl:text-[13px]">
                              {CREATOR_STUDIO}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground 2xl:text-sm">
                            {LANDING_COPY.creator.role}
                          </p>
                        </div>
                      </div>

                      <p className="max-w-prose text-sm leading-relaxed text-muted-foreground 2xl:text-[15px] 2xl:leading-relaxed">
                        {LANDING_COPY.creator.bio}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Magnetic strength={0.16}>
                          <a
                            href={CREATOR_GITHUB}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group/link flex min-h-[56px] items-center justify-between gap-2 rounded-xl border border-black/[0.05] bg-[#F4F3F0]/80 px-4 py-2.5 text-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-white"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <Code2 className="h-4 w-4 shrink-0 text-foreground" />
                              <div className="min-w-0">
                                <div className="text-[11px] text-muted-foreground">
                                  {LANDING_COPY.creator.githubLabel}
                                </div>
                                <div className="truncate font-medium text-foreground">
                                  {CREATOR_HANDLE}
                                </div>
                              </div>
                            </div>
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 group-hover/link:text-foreground" />
                          </a>
                        </Magnetic>

                        <Magnetic strength={0.16}>
                          <a
                            href={CREATOR_REPO}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group/link flex min-h-[56px] items-center justify-between gap-2 rounded-xl border border-black/[0.05] bg-[#F4F3F0]/80 px-4 py-2.5 text-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-white"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <Sparkles className="h-4 w-4 shrink-0 text-foreground" />
                              <div className="min-w-0">
                                <div className="text-[11px] text-muted-foreground">
                                  {LANDING_COPY.creator.repoLabel}
                                </div>
                                <div className="truncate font-medium text-foreground">
                                  {LANDING_COPY.creator.repoShort}
                                </div>
                              </div>
                            </div>
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 group-hover/link:text-foreground" />
                          </a>
                        </Magnetic>
                      </div>

                      <div className="flex flex-col gap-2.5 rounded-xl border border-black/[0.05] bg-[#F4F3F0]/80 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Mail className="h-4 w-4 shrink-0 text-foreground" />
                          <div className="min-w-0">
                            <div className="text-[11px] text-muted-foreground">
                              {LANDING_COPY.creator.emailLabel}
                            </div>
                            <a
                              href={`mailto:${CREATOR_EMAIL}`}
                              className="block truncate font-mono text-xs font-medium text-foreground hover:underline sm:text-sm"
                            >
                              {CREATOR_EMAIL}
                            </a>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="w-full gap-1.5 bg-white/85 transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] sm:w-auto"
                          onClick={() => void handleCopyEmail()}
                        >
                          {emailCopied ? (
                            <Check className="h-3.5 w-3.5 text-[#E85D43]" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {emailCopied
                              ? LANDING_COPY.creator.copied
                              : LANDING_COPY.creator.copyEmail}
                          </span>
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </Tilt>
            </Reveal>

            {/* Signature Pix 11977440146 Frosted-Glass Card with Subtle Parallax */}
            <Reveal variant="translate" delay={100} className="lg:col-span-6">
              <Tilt maxTilt={2.2}>
                <div
                  ref={pixCardRef}
                  className="relative h-full overflow-hidden rounded-2xl border border-white/85 bg-[#ECEAE5] shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_18px_42px_-20px_rgba(11,11,12,0.1)] ring-1 ring-black/[0.06]"
                >
                  <img
                    ref={pixMediaRef}
                    src={auraMeshWash}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    className="pointer-events-none absolute -inset-y-8 inset-x-0 h-[120%] w-full object-cover object-right opacity-85 transition-transform duration-700 ease-out select-none will-change-transform group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 backdrop-blur-[2px]"
                    style={{
                      background:
                        "linear-gradient(100deg, rgba(255,255,255,0.94) 0%, rgba(255,255,255,0.78) 54%, rgba(255,255,255,0.34) 100%)",
                    }}
                  />

                  <div className="relative z-10 flex h-full flex-col justify-between gap-6 p-6 sm:p-8 2xl:p-10 3xl:p-12">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0B0B0C] text-white transition-transform duration-300 group-hover:scale-105">
                            <Coffee className="h-4 w-4" />
                          </span>
                          <h3 className="text-lg font-semibold text-foreground 2xl:text-xl">
                            {LANDING_COPY.creator.pixTitle}
                          </h3>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-semibold tracking-[0.16em] text-foreground/75 2xl:text-xs">
                            {LANDING_COPY.creator.pixTag}
                          </span>
                          <span aria-hidden="true" className="flex items-center gap-1">
                            <span className="h-2 w-2 rounded-full bg-[#E85D43]" />
                            <span className="h-2 w-2 rounded-full bg-[#D96B96]" />
                            <span className="h-2 w-2 rounded-full bg-[#8A7AE8]" />
                          </span>
                        </div>
                      </div>
                      <p className="max-w-prose text-sm leading-relaxed text-foreground/75 2xl:text-[15px]">
                        {LANDING_COPY.creator.pixDescription}
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div className="flex flex-col gap-2 rounded-xl border border-white/80 bg-white/85 p-4 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between 2xl:p-5">
                        <div>
                          <div className="text-xs text-muted-foreground">
                            {LANDING_COPY.creator.pixKeyLabel}
                          </div>
                          <div className="font-mono text-xl font-semibold tracking-wider text-foreground tabular-nums select-all sm:text-2xl 2xl:text-3xl">
                            {PIX_KEY}
                          </div>
                        </div>
                        <div className="font-mono text-xs text-muted-foreground 2xl:text-[13px]">
                          {PIX_RECIPIENT}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Magnetic strength={0.18}>
                          <Button
                            type="button"
                            className="w-full gap-2 transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98]"
                            onClick={() => void handleCopyPix()}
                          >
                            {pixCopied ? (
                              <Check className="h-4 w-4" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                            <span>
                              {pixCopied
                                ? LANDING_COPY.creator.copied
                                : LANDING_COPY.creator.pixCopyKey}
                            </span>
                          </Button>
                        </Magnetic>
                        <Magnetic strength={0.18}>
                          <Button
                            type="button"
                            variant="outline"
                            className="w-full gap-2 bg-white/90 backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98]"
                            onClick={() => setPixOpen(true)}
                          >
                            <QrCode className="h-4 w-4" />
                            <span>{LANDING_COPY.creator.pixShowQr}</span>
                          </Button>
                        </Magnetic>
                      </div>
                    </div>
                  </div>
                </div>
              </Tilt>
            </Reveal>
          </div>
        </section>

        {/* 06 · WINGET INSTALL & GSAP FAQ ACCORDION */}
        <section
          id="faq"
          className="container-custom relative z-20 scroll-mt-20 py-16 sm:py-24 2xl:py-32 3xl:py-40 4xl:py-48"
        >
          <ArchiveLine
            index={LANDING_COPY.install.index}
            label={LANDING_COPY.install.eyebrow}
            className="mb-10 2xl:mb-14"
          />

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12 2xl:gap-16 3xl:gap-20">
            <div className="space-y-6 lg:col-span-5">
              <Reveal variant="clip">
                <h2 className="heading-display text-foreground">
                  {LANDING_COPY.install.title}
                </h2>
              </Reveal>

              <Reveal variant="translate" delay={90}>
                <Magnetic strength={0.15}>
                  <button
                    type="button"
                    onClick={() => void handleCopyWinget()}
                    aria-label={LANDING_COPY.install.copyCommandAria}
                    className="group relative flex min-h-[56px] w-full max-w-xl items-center justify-between gap-3 overflow-hidden rounded-xl border border-white/85 bg-white/80 px-5 py-3.5 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] ring-1 ring-black/[0.06] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:ring-black/[0.12] active:scale-[0.99]"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <Terminal className="h-4 w-4 shrink-0 text-[#E85D43]" />
                      <code className="truncate font-mono text-xs text-foreground sm:text-sm 2xl:text-[15px]">
                        {LANDING_COPY.install.command}
                      </code>
                    </span>
                    {wingetCopied ? (
                      <Check className="h-4 w-4 shrink-0 text-[#E85D43]" />
                    ) : (
                      <Copy className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
                    )}
                    <span
                      aria-hidden="true"
                      className="bg-editorial-gradient absolute inset-x-0 bottom-0 h-[2px] w-0 transition-all duration-500 ease-out group-hover:w-full group-focus-visible:w-full"
                    />
                  </button>
                </Magnetic>
              </Reveal>
            </div>

            <div className="lg:col-span-7">
              <Suspense
                fallback={
                  <div className="min-h-[260px] rounded-xl bg-white/60" />
                }
              >
                <EditorialFaqAccordion faqs={LANDING_COPY.install.faqs} />
              </Suspense>
            </div>
          </div>
        </section>

        {/* FULL-BLEED CINEMA FINAL EDITORIAL CTA BAND */}
        <section
          ref={finalBandRef}
          className="relative mt-8 w-full overflow-hidden bg-[#F4F3F0] 2xl:mt-14"
        >
          <img
            ref={finalBandMediaRef}
            src={auraMeshWash}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="pointer-events-none absolute -inset-y-10 inset-x-0 h-[120%] w-full object-cover object-center opacity-90 select-none will-change-transform"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-white/50"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-28"
            style={{
              background:
                "linear-gradient(180deg, #F4F3F0 0%, rgba(244,243,240,0) 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28"
            style={{
              background:
                "linear-gradient(0deg, #F4F3F0 0%, rgba(244,243,240,0) 100%)",
            }}
          />

          <div className="container-custom relative z-10 py-20 text-center sm:py-28 2xl:py-36 3xl:py-44">
            <div className="mx-auto max-w-3xl space-y-6 2xl:max-w-4xl 2xl:space-y-7">
              <div
                aria-hidden="true"
                className="inline-flex items-center gap-1.5"
              >
                <span className="h-2 w-2 rounded-full bg-[#E85D43]" />
                <span className="h-2 w-2 rounded-full bg-[#D96B96]" />
                <span className="h-2 w-2 rounded-full bg-[#8A7AE8]" />
              </div>
              <Reveal variant="clip">
                <h2 className="heading-display text-foreground">
                  {LANDING_COPY.finalCta.title}
                </h2>
              </Reveal>
              <Reveal variant="translate" delay={90}>
                <p className="mx-auto max-w-prose text-sm leading-relaxed text-foreground/75 sm:text-base 2xl:text-lg">
                  {LANDING_COPY.finalCta.subtitle}
                </p>
              </Reveal>
              <Reveal variant="translate" delay={150}>
                <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row 2xl:gap-4">
                  <Magnetic strength={0.2}>
                    <Button
                      asChild
                      size="lg"
                      className="group gap-2 transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] 2xl:px-7"
                    >
                      <a
                        href={CREATOR_REPO}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Download className="h-4 w-4" />
                        <span>{LANDING_COPY.finalCta.primaryCta}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 opacity-75 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </a>
                    </Button>
                  </Magnetic>
                  <Magnetic strength={0.18}>
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      className="group gap-2 bg-white/90 backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] 2xl:px-7"
                      onClick={onOpenApp}
                    >
                      <SlidersHorizontal className="h-4 w-4" />
                      <span>{LANDING_COPY.finalCta.secondaryCta}</span>
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </Button>
                  </Magnetic>
                </div>
              </Reveal>
              <p className="font-mono text-xs text-foreground/60 2xl:text-[13px]">
                {LANDING_COPY.finalCta.footnote}
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* MONUMENTAL EDITORIAL FOOTER */}
      <footer
        ref={footerRef}
        className="relative flex min-h-[420px] w-full flex-col justify-between overflow-hidden bg-[#F4F3F0] sm:min-h-[480px] lg:min-h-[540px] 2xl:min-h-[620px] 3xl:min-h-[680px]"
      >
        <img
          ref={footerMediaRef}
          src={editorialHorizonWave}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="pointer-events-none absolute -inset-y-8 inset-x-0 h-[116%] w-full object-cover object-bottom select-none will-change-transform"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-44 sm:h-52"
          style={{
            background:
              "linear-gradient(180deg, #F4F3F0 0%, rgba(244,243,240,0.88) 32%, rgba(244,243,240,0) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(0deg, rgba(11,11,12,0.58) 0%, rgba(11,11,12,0.28) 44%, rgba(11,11,12,0) 76%)",
          }}
        />

        <div className="container-custom relative z-10 flex flex-wrap items-center justify-between gap-4 pt-8 text-xs sm:pt-10 2xl:pt-12">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex items-center gap-0.5 text-[#0B0B0C]"
            >
              <span className="h-3.5 w-1.5 rounded-full bg-current" />
              <span className="h-3.5 w-3.5 rounded-full bg-current" />
            </span>
            <span className="font-semibold tracking-[-0.02em] text-foreground 2xl:text-sm">
              {LANDING_COPY.brand}
            </span>
            <span className="font-mono text-[11px] text-foreground/60 2xl:text-xs">
              {LANDING_COPY.version}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.14em] text-foreground/75 2xl:text-xs">
            <span>{LANDING_COPY.footer.established}</span>
            <button
              type="button"
              onClick={onOpenApp}
              className="uppercase text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <FlipLink text={LANDING_COPY.footer.openApp} />
            </button>
            <a
              href={CREATOR_REPO}
              target="_blank"
              rel="noopener noreferrer"
              className="uppercase text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <FlipLink text={LANDING_COPY.footer.github} />
            </a>
            <button
              type="button"
              onClick={() => setPixOpen(true)}
              className="uppercase text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <FlipLink text={LANDING_COPY.footer.pix} />
            </button>
          </div>
        </div>

        <div className="container-custom relative z-10 pb-20 pt-24 sm:pt-28 2xl:pb-24">
          <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:gap-10 2xl:gap-14">
            <div className="min-w-0 lg:col-span-8 xl:col-span-9">
              <div
                ref={footerWordmarkRef}
                aria-hidden="true"
                className="select-none whitespace-nowrap text-[clamp(2.85rem,11.2vw,5.25rem)] font-semibold leading-[0.86] tracking-[-0.055em] text-[#FAF8F4] drop-shadow-[0_4px_24px_rgba(11,11,12,0.22)] will-change-transform lg:text-[clamp(4.4rem,7.8vw,10.25rem)]"
              >
                {LANDING_COPY.brand}
              </div>
            </div>

            <div className="flex flex-col justify-between gap-5 text-[#FAF8F4] lg:col-span-4 xl:col-span-3">
              <div className="space-y-2.5">
                <div className="font-mono text-sm font-semibold tracking-[0.14em] text-[#FAF8F4] 2xl:text-base">
                  {CREATOR_STUDIO}
                </div>
                <p className="max-w-prose text-xs leading-relaxed text-[#FAF8F4]/85 sm:text-[13px] 2xl:text-sm">
                  {LANDING_COPY.footer.colophon}
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 pt-3 font-mono text-[11px] uppercase tracking-[0.16em] text-[#FAF8F4]/85">
                <span>{CREATOR_NAME}</span>
                <button
                  type="button"
                  onClick={scrollToTop}
                  className="inline-flex items-center gap-1 uppercase text-[#FAF8F4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <FlipLink text={LANDING_COPY.footer.backToTop} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </footer>

      <PixSupportModal open={pixOpen} onClose={() => setPixOpen(false)} />
      <FloatingCta
        label={LANDING_COPY.nav.openApp}
        tooltip={LANDING_COPY.hero.secondaryCta}
        onClick={onOpenApp}
      />
      <BackToTop />
    </div>
  );
}
