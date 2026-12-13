import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Code2,
  Coffee,
  Copy,
  Download,
  ExternalLink,
  Mail,
  QrCode,
  SlidersHorizontal,
  Sparkles,
  Terminal,
} from "lucide-react";
import { toast } from "sonner";
import { ScrollProvider } from "@/components/motion/ScrollContext";
import { GrainBackground } from "@/components/motion/GrainBackground";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { BackToTop } from "@/components/motion/BackToTop";
import { ArchiveLine } from "@/components/motion/ArchiveLine";
import {
  EditorialMaskReveal,
  ScrollHairlineRule,
  ScrollHighlightText,
} from "@/components/motion/ScrollEditorial";
import { EasingCurvePreview } from "@/components/EasingCurvePreview";
import { SmartNavbar } from "@/components/SmartNavbar";
import { PixSupportModal } from "@/components/settings/PixSupportModal";
import { Button, applyEditorialPointerCoords } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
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
  copyToClipboard,
} from "@/lib/donate";
import { cn } from "@/lib/utils";
import auraMeshWash from "@/assets/images/aura_mesh_wash_1797104001700.jpg";
import editorialHorizonWave from "@/assets/images/editorial_horizon_wave_1797103984552.jpg";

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
  const [pixOpen, setPixOpen] = useState(false);
  const [pixCopied, setPixCopied] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [wingetCopied, setWingetCopied] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const heroRef = useRef<HTMLElement | null>(null);
  const reducedMotion = Boolean(useReducedMotion());
  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroAuraY = useTransform(heroScrollProgress, [0, 1], ["0%", "14%"]);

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

  const selectPreset = (preset: LandingPreset) => {
    setActivePreset(preset);
    setDurationMs(preset.durationMs);
    setStepPx(preset.stepPx);
  };

  const handleCopyPix = async () => {
    const ok = await copyToClipboard(PIX_KEY);
    if (ok) {
      setPixCopied(true);
      toast.success(LANDING_COPY.creator.pixCopiedToast);
      window.setTimeout(() => setPixCopied(false), 2400);
    }
  };

  const handleCopyEmail = async () => {
    const ok = await copyToClipboard(CREATOR_EMAIL);
    if (ok) {
      setEmailCopied(true);
      toast.success(LANDING_COPY.creator.emailCopied);
      window.setTimeout(() => setEmailCopied(false), 2400);
    }
  };

  const handleCopyWinget = async () => {
    const ok = await copyToClipboard(LANDING_COPY.install.command);
    if (ok) {
      setWingetCopied(true);
      toast.success(LANDING_COPY.install.copiedToast);
      window.setTimeout(() => setWingetCopied(false), 2400);
    }
  };

  return (
    <div className="main-root relative flex min-h-[100dvh] w-full flex-col bg-background text-foreground">
      <GrainBackground />
      <ScrollProgress />

      {/* Smart Auto-Hiding Navbar */}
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

      <main className="flex-1">
        {/* 01 · FULL-BLEED CINEMA HERO WITH ASYMMETRIC 12-COLUMN ARCHITECTURE */}
        <section
          ref={heroRef}
          id="hero"
          className="relative flex min-h-[90dvh] w-full flex-col justify-between overflow-hidden border-b border-foreground/10 bg-[#F4F3F0] 2xl:min-h-[92dvh]"
        >
          <motion.img
            src={auraMeshWash}
            alt=""
            aria-hidden="true"
            style={reducedMotion ? undefined : { y: heroAuraY }}
            className="pointer-events-none absolute -inset-y-12 inset-x-0 h-[118%] w-full object-cover object-[72%_center] opacity-95 select-none will-change-transform sm:object-right"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(105deg, rgba(244,243,240,0.92) 0%, rgba(244,243,240,0.66) 44%, rgba(244,243,240,0.16) 100%)",
            }}
          />

          <div className="relative z-20 mx-auto flex w-full max-w-cinema flex-1 flex-col justify-between px-4 pb-10 pt-28 sm:px-6 sm:pb-14 sm:pt-32 lg:px-8 lg:pt-36 xl:px-10 2xl:px-14 2xl:pb-16 2xl:pt-44 3xl:px-20 3xl:pb-20 3xl:pt-52 4xl:px-24 4xl:pt-56">
            <div className="space-y-10 2xl:space-y-14">
              {/* Eyebrow & Monumental Display Headline */}
              <div className="max-w-5xl space-y-6 3xl:max-w-6xl 3xl:space-y-8">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-[11px] font-semibold tracking-[0.18em] text-foreground/70 2xl:text-xs">
                    {LANDING_COPY.hero.index}
                  </span>
                  <span aria-hidden="true" className="h-px w-8 bg-foreground/25 2xl:w-12" />
                  <span className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-foreground/75 2xl:text-xs">
                    {LANDING_COPY.hero.eyebrow}
                  </span>
                  <span aria-hidden="true" className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#E85D43]" />
                    <span className="h-2 w-2 rounded-full bg-[#D96B96]" />
                    <span className="h-2 w-2 rounded-full bg-[#8A7AE8]" />
                  </span>
                </div>

                <h1 className="text-[clamp(2.5rem,5.4vw,6.25rem)] font-semibold leading-[1.01] tracking-[-0.045em] text-foreground">
                  {LANDING_COPY.hero.titlePrefix}{" "}
                  <span className="italic font-normal text-foreground">
                    {LANDING_COPY.hero.titleAccent}
                  </span>
                </h1>
              </div>

              {/* Asymmetric 12-Col Lower Hero Split: Copy + CTAs Left / Editorial Specs Right */}
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end 2xl:gap-14">
                <div className="space-y-6 lg:col-span-7 2xl:space-y-7">
                  <p className="max-w-[54ch] text-base leading-relaxed text-foreground/75 sm:text-lg 2xl:text-xl 2xl:leading-relaxed">
                    {LANDING_COPY.hero.subtitle}
                  </p>

                  <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center 2xl:gap-4">
                    <Button asChild size="lg" className="gap-2 2xl:px-7">
                      <a
                        href={CREATOR_REPO}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Download className="h-4 w-4 shrink-0" />
                        <span>{LANDING_COPY.hero.primaryCta}</span>
                      </a>
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      className="gap-2 bg-white/90 2xl:px-7"
                      onClick={onOpenApp}
                    >
                      <SlidersHorizontal className="h-4 w-4 shrink-0" />
                      <span>{LANDING_COPY.hero.secondaryCta}</span>
                      <ArrowRight className="h-4 w-4 shrink-0" />
                    </Button>
                  </div>

                  <p className="font-mono text-xs text-foreground/60 2xl:text-[13px]">
                    {LANDING_COPY.hero.trustNote}
                  </p>
                </div>

                {/* Unboxed Architectural Spec Columns balancing wide Full HD / 2K / 4K canvas */}
                <div className="grid grid-cols-1 gap-6 border-t border-foreground/15 pt-6 sm:grid-cols-3 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0 2xl:gap-8 2xl:pl-14">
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

            {/* Full-Width Cinema Compatible Apps Strip */}
            <div className="mt-14 border-t border-foreground/15 pt-6 sm:mt-20 2xl:mt-24 2xl:pt-8">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
                <p className="shrink-0 font-mono text-[11px] uppercase tracking-[0.16em] text-foreground/60 2xl:text-xs">
                  {LANDING_COPY.hero.appsLabel}
                </p>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-foreground/80 sm:text-sm lg:flex-1 lg:justify-between lg:gap-x-4 2xl:text-[15px]">
                  {LANDING_COPY.hero.apps.map((app) => (
                    <span key={app} className="whitespace-nowrap">
                      {app}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 02 · CENTERED EDITORIAL MANIFESTO READING SANCTUARY */}
        <section
          aria-label={LANDING_COPY.manifesto.eyebrow}
          className="relative z-20 mx-auto w-full max-w-cinema px-4 py-20 sm:px-6 sm:py-28 lg:px-8 xl:px-10 2xl:px-14 2xl:py-36 3xl:px-20 3xl:py-44 4xl:px-24 4xl:py-52"
        >
          <ArchiveLine
            index={LANDING_COPY.manifesto.index}
            label={LANDING_COPY.manifesto.eyebrow}
            className="mb-12 2xl:mb-16 3xl:mb-20"
          />

          <div className="mx-auto max-w-4xl 2xl:max-w-5xl">
            <ScrollHighlightText
              segments={LANDING_COPY.manifesto.segments}
              className="justify-center text-center text-[clamp(1.6rem,3.1vw,3.35rem)] leading-[1.2]"
            />
          </div>

          <ScrollHairlineRule className="mt-14 sm:mt-20 2xl:mt-24 3xl:mt-28" />
        </section>

        {/* 03 · INTERACTIVE SCROLL PHYSICS LAB */}
        <section
          id="laboratorio"
          className="relative z-20 mx-auto w-full max-w-cinema scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24 lg:px-8 xl:px-10 2xl:px-14 2xl:py-32 3xl:px-20 3xl:py-40 4xl:px-24 4xl:py-48"
        >
          <ArchiveLine
            index={LANDING_COPY.lab.index}
            label={LANDING_COPY.lab.eyebrow}
            className="mb-10 2xl:mb-14"
          />

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12 2xl:gap-16 3xl:gap-20">
            <div className="space-y-5 lg:col-span-5 2xl:space-y-6">
              <EditorialMaskReveal>
                <h2 className="heading-display text-foreground">
                  {LANDING_COPY.lab.title}
                </h2>
              </EditorialMaskReveal>
              <p className="max-w-[48ch] text-sm leading-relaxed text-muted-foreground sm:text-base 2xl:text-lg">
                {LANDING_COPY.lab.subtitle}
              </p>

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
                        "min-h-[40px] rounded-full border px-4 py-2 text-xs font-medium transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 active:scale-[0.97] sm:min-h-[38px] 2xl:px-5 2xl:text-[13px]",
                        isActive
                          ? "btn-editorial-primary border-transparent bg-[#0B0B0C] text-white shadow-[0_2px_8px_-2px_rgba(11,11,12,0.24)]"
                          : "btn-editorial-outline border-foreground/15 bg-white/95 text-foreground/85",
                      )}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Gradient Controls Workbench */}
            <div className="overflow-hidden rounded-lg border border-foreground/10 bg-white/95 shadow-[0_1px_0_rgba(11,11,12,0.04)] lg:col-span-7">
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

                <div className="space-y-6 border-t border-foreground/10 pt-6 2xl:space-y-7 2xl:pt-8">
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

                <div className="border-t border-foreground/10 pt-5 2xl:pt-6">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-full gap-2 sm:w-auto"
                    onClick={onOpenApp}
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    <span>{LANDING_COPY.lab.openFullSettings}</span>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 04 · ARCHITECTURAL FEATURES CINEMA BENTO GRID */}
        <section
          id="recursos"
          className="relative z-20 mx-auto w-full max-w-cinema scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24 lg:px-8 xl:px-10 2xl:px-14 2xl:py-32 3xl:px-20 3xl:py-40 4xl:px-24 4xl:py-48"
        >
          <ArchiveLine
            index={LANDING_COPY.features.index}
            label={LANDING_COPY.features.eyebrow}
            className="mb-10 2xl:mb-14"
          />

          {/* 12-Col Editorial Split Header: Balances full Cinema width cleanly */}
          <div className="mb-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end 2xl:mb-16 2xl:gap-12">
            <div className="lg:col-span-7">
              <EditorialMaskReveal>
                <h2 className="heading-display text-foreground">
                  {LANDING_COPY.features.title}
                </h2>
              </EditorialMaskReveal>
            </div>
            <div className="lg:col-span-5 lg:flex lg:justify-end">
              <p className="max-w-prose text-sm leading-relaxed text-muted-foreground sm:text-base 2xl:text-lg">
                {LANDING_COPY.features.subtitle}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-12 2xl:gap-7 3xl:gap-8">
            {LANDING_COPY.features.items.map((item, idx) => {
              const isClosingBar =
                idx === LANDING_COPY.features.items.length - 1;
              return (
                <article
                  key={item.index}
                  className={cn(
                    "relative overflow-hidden rounded-lg border border-foreground/10 bg-white/95 shadow-[0_1px_0_rgba(11,11,12,0.04)] transition-colors hover:border-foreground/25",
                    item.featured
                      ? "p-7 sm:p-9 md:col-span-12 lg:col-span-8 lg:flex lg:min-h-[250px] lg:flex-col lg:justify-between 2xl:min-h-[290px] 2xl:p-11 3xl:min-h-[320px] 3xl:p-12"
                      : isClosingBar
                        ? "p-7 sm:p-9 md:col-span-12 lg:col-span-12 2xl:px-11 2xl:py-10 3xl:px-12"
                        : "flex flex-col justify-between p-7 md:col-span-6 lg:col-span-4 lg:min-h-[210px] 2xl:min-h-[250px] 2xl:p-9 3xl:p-10",
                  )}
                >
                  {item.featured && (
                    <>
                      <img
                        src={auraMeshWash}
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-75 select-none"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            "linear-gradient(100deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.74) 55%, rgba(255,255,255,0.28) 100%)",
                        }}
                      />
                    </>
                  )}

                  <div
                    className={cn(
                      "relative z-10 flex h-full flex-col",
                      isClosingBar
                        ? "gap-3 md:flex-row md:items-center md:justify-between md:gap-10"
                        : "justify-between gap-6",
                    )}
                  >
                    <div
                      className={cn(
                        isClosingBar ? "space-y-2 md:shrink-0" : "space-y-3.5",
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-semibold text-[#E85D43] 2xl:text-[13px]">
                          {item.index}
                        </span>
                        {item.featured && (
                          <span
                            aria-hidden="true"
                            className="flex items-center gap-1.5"
                          >
                            <span className="h-2 w-2 rounded-full bg-[#E85D43]" />
                            <span className="h-2 w-2 rounded-full bg-[#D96B96]" />
                            <span className="h-2 w-2 rounded-full bg-[#8A7AE8]" />
                          </span>
                        )}
                      </div>
                      <h3
                        className={cn(
                          "font-semibold tracking-[-0.025em] text-foreground",
                          item.featured
                            ? "text-xl leading-tight sm:text-2xl 2xl:text-3xl"
                            : "heading-section",
                        )}
                      >
                        {item.title}
                      </h3>
                    </div>
                    <p
                      className={cn(
                        "text-sm leading-relaxed text-muted-foreground 2xl:text-[15px] 2xl:leading-relaxed",
                        item.featured && "max-w-[56ch] text-foreground/75 2xl:text-base",
                        isClosingBar && "md:max-w-2xl",
                      )}
                    >
                      {item.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 05 · CREATOR (VICTOR CARDOSO / BRASIL ARTE) & PIX 11977440146 */}
        <section
          id="criador"
          className="relative z-20 mx-auto w-full max-w-cinema scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24 lg:px-8 xl:px-10 2xl:px-14 2xl:py-32 3xl:px-20 3xl:py-40 4xl:px-24 4xl:py-48"
        >
          <ArchiveLine
            index={LANDING_COPY.creator.index}
            label={LANDING_COPY.creator.eyebrow}
            className="mb-10 2xl:mb-14"
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 2xl:gap-8 3xl:gap-10">
            {/* Creator Dossier */}
            <div className="overflow-hidden rounded-lg border border-foreground/10 bg-white/95 shadow-[0_1px_0_rgba(11,11,12,0.04)] lg:col-span-6">
              <div
                aria-hidden="true"
                className="bg-editorial-gradient h-[2px] w-full"
              />
              <div className="flex h-full flex-col justify-between space-y-6 p-6 sm:p-8 2xl:p-10 3xl:p-12">
                <div className="space-y-5">
                  <div className="flex items-center gap-4">
                    <div
                      aria-hidden="true"
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#0B0B0C] font-mono text-sm font-semibold tracking-wider text-white 2xl:h-14 2xl:w-14 2xl:text-base"
                    >
                      {CREATOR_INITIALS}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2">
                        <h2 className="text-lg font-semibold text-foreground 2xl:text-xl">
                          {CREATOR_NAME}
                        </h2>
                        <span aria-hidden="true" className="text-foreground/30">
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

                  <p className="max-w-[58ch] text-sm leading-relaxed text-muted-foreground 2xl:text-[15px] 2xl:leading-relaxed">
                    {LANDING_COPY.creator.bio}
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <a
                      href={CREATOR_GITHUB}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex min-h-[56px] items-center justify-between gap-2 rounded-md border border-foreground/15 bg-[#F4F3F0]/65 px-4 py-2.5 text-sm transition-colors hover:border-foreground/45 hover:bg-white"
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
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted-foreground group-hover:text-foreground" />
                    </a>

                    <a
                      href={CREATOR_REPO}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex min-h-[56px] items-center justify-between gap-2 rounded-md border border-foreground/15 bg-[#F4F3F0]/65 px-4 py-2.5 text-sm transition-colors hover:border-foreground/45 hover:bg-white"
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
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted-foreground group-hover:text-foreground" />
                    </a>
                  </div>

                  <div className="flex flex-col gap-2.5 rounded-md border border-foreground/15 bg-[#F4F3F0]/65 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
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
                      className="w-full gap-1.5 sm:w-auto"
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

            {/* Signature Pix 11977440146 Print Card */}
            <div className="relative overflow-hidden rounded-lg border border-foreground/15 bg-[#F4F3F0] shadow-[0_1px_0_rgba(11,11,12,0.04)] lg:col-span-6">
              <img
                src={auraMeshWash}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-85 select-none"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(100deg, rgba(255,255,255,0.94) 0%, rgba(255,255,255,0.78) 54%, rgba(255,255,255,0.32) 100%)",
                }}
              />

              <div className="relative z-10 flex h-full flex-col justify-between gap-6 p-6 sm:p-8 2xl:p-10 3xl:p-12">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#0B0B0C] text-white">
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
                  <p className="max-w-[54ch] text-sm leading-relaxed text-foreground/75 2xl:text-[15px]">
                    {LANDING_COPY.creator.pixDescription}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex flex-col gap-2 rounded-md border border-foreground/15 bg-white/95 p-4 sm:flex-row sm:items-center sm:justify-between 2xl:p-5">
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
                    <Button
                      type="button"
                      className="w-full gap-2"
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
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full gap-2 bg-white/95"
                      onClick={() => setPixOpen(true)}
                    >
                      <QrCode className="h-4 w-4" />
                      <span>{LANDING_COPY.creator.pixShowQr}</span>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 06 · WINGET INSTALL & FAQ */}
        <section
          id="faq"
          className="relative z-20 mx-auto w-full max-w-cinema scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24 lg:px-8 xl:px-10 2xl:px-14 2xl:py-32 3xl:px-20 3xl:py-40 4xl:px-24 4xl:py-48"
        >
          <ArchiveLine
            index={LANDING_COPY.install.index}
            label={LANDING_COPY.install.eyebrow}
            className="mb-10 2xl:mb-14"
          />

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12 2xl:gap-16 3xl:gap-20">
            <div className="space-y-6 lg:col-span-5">
              <EditorialMaskReveal>
                <h2 className="heading-display text-foreground">
                  {LANDING_COPY.install.title}
                </h2>
              </EditorialMaskReveal>

              <button
                type="button"
                onClick={() => void handleCopyWinget()}
                aria-label={LANDING_COPY.install.copyCommandAria}
                className="group flex min-h-[56px] w-full max-w-xl items-center justify-between gap-3 rounded-md border border-foreground/15 bg-white/95 px-5 py-3.5 text-left transition-colors hover:border-foreground"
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
                  <Copy className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-foreground" />
                )}
              </button>
            </div>

            <div className="divide-y divide-foreground/10 rounded-lg border border-foreground/10 bg-white/95 px-5 sm:px-7 lg:col-span-7 2xl:px-10">
              {LANDING_COPY.install.faqs.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={faq.question} className="py-4 2xl:py-6">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex min-h-[44px] w-full items-center justify-between gap-4 text-left text-sm font-semibold text-foreground sm:text-base 2xl:text-lg"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200",
                          isOpen && "rotate-180 text-foreground",
                        )}
                      />
                    </button>
                    {isOpen && (
                      <p className="max-w-prose pt-2.5 text-sm leading-relaxed text-muted-foreground 2xl:text-[15px] 2xl:leading-relaxed">
                        {faq.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FULL-BLEED CINEMA FINAL EDITORIAL CTA BAND */}
        <section className="relative mt-8 w-full overflow-hidden border-y border-foreground/10 bg-[#F4F3F0] 2xl:mt-14">
          <img
            src={auraMeshWash}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-90 select-none"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-white/50"
          />

          <div className="relative z-10 mx-auto w-full max-w-cinema px-4 py-20 text-center sm:px-6 sm:py-28 lg:px-8 xl:px-10 2xl:px-14 2xl:py-36 3xl:px-20 3xl:py-44 4xl:px-24">
            <div className="mx-auto max-w-3xl space-y-6 2xl:max-w-4xl 2xl:space-y-7">
              <div
                aria-hidden="true"
                className="inline-flex items-center gap-1.5"
              >
                <span className="h-2 w-2 rounded-full bg-[#E85D43]" />
                <span className="h-2 w-2 rounded-full bg-[#D96B96]" />
                <span className="h-2 w-2 rounded-full bg-[#8A7AE8]" />
              </div>
              <EditorialMaskReveal>
                <h2 className="heading-display text-foreground">
                  {LANDING_COPY.finalCta.title}
                </h2>
              </EditorialMaskReveal>
              <p className="mx-auto max-w-[54ch] text-sm leading-relaxed text-foreground/75 sm:text-base 2xl:text-lg">
                {LANDING_COPY.finalCta.subtitle}
              </p>
              <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row 2xl:gap-4">
                <Button asChild size="lg" className="gap-2 2xl:px-7">
                  <a
                    href={CREATOR_REPO}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Download className="h-4 w-4" />
                    <span>{LANDING_COPY.finalCta.primaryCta}</span>
                  </a>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className="gap-2 bg-white/95 2xl:px-7"
                  onClick={onOpenApp}
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  <span>{LANDING_COPY.finalCta.secondaryCta}</span>
                </Button>
              </div>
              <p className="font-mono text-xs text-foreground/60 2xl:text-[13px]">
                {LANDING_COPY.finalCta.footnote}
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* IRONCLAD LABS–INSPIRED FULL-BLEED GRAINY HORIZON FOOTER */}
      <footer className="relative w-full overflow-hidden bg-[#F4F3F0]">
        <div className="relative z-10 mx-auto flex w-full max-w-cinema flex-col items-start justify-between gap-4 px-4 py-8 text-xs text-muted-foreground sm:flex-row sm:items-center sm:px-6 lg:px-8 xl:px-10 2xl:px-14 2xl:py-10 3xl:px-20 4xl:px-24">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-semibold tracking-[-0.02em] text-foreground 2xl:text-sm">
              {LANDING_COPY.brand}
            </span>
            <span className="font-mono text-[11px] 2xl:text-xs">{LANDING_COPY.version}</span>
            <span aria-hidden="true" className="text-foreground/30">
              ·
            </span>
            <span className="2xl:text-[13px]">{LANDING_COPY.footer.tagline}</span>
          </div>

          <div className="flex flex-wrap items-center gap-5 font-mono text-[11px] 2xl:text-xs">
            <button
              type="button"
              onClick={onOpenApp}
              className="text-foreground underline-offset-4 hover:underline"
            >
              {LANDING_COPY.footer.openApp}
            </button>
            <a
              href={CREATOR_REPO}
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground underline-offset-4 hover:underline"
            >
              {LANDING_COPY.footer.github}
            </a>
            <span className="text-foreground">{CREATOR_NAME}</span>
            <span className="tracking-wider text-[#E85D43]">
              {CREATOR_STUDIO}
            </span>
          </div>
        </div>

        <div className="relative h-40 w-full sm:h-52 md:h-60 2xl:h-72 3xl:h-80 4xl:h-96">
          <img
            src={editorialHorizonWave}
            alt=""
            aria-hidden="true"
            className="pointer-events-none h-full w-full object-cover object-bottom select-none"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-20"
            style={{
              background:
                "linear-gradient(180deg, #F4F3F0 0%, rgba(244,243,240,0) 100%)",
            }}
          />
        </div>
      </footer>

      <PixSupportModal open={pixOpen} onClose={() => setPixOpen(false)} />
      <BackToTop />
    </div>
  );
}
