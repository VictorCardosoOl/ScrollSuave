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
import {
  EditorialMaskReveal,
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
          className="relative flex min-h-[90dvh] w-full flex-col justify-between overflow-hidden bg-[#F4F3F0] 2xl:min-h-[92dvh]"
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
              {/* Eyebrow & Monumental Display Headline */}
              <div className="space-y-6 3xl:space-y-8">
                <div className="flex flex-wrap items-center gap-3">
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
                  <p className="max-w-prose text-base leading-relaxed text-foreground/75 sm:text-lg 2xl:text-xl 2xl:leading-relaxed">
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

                {/* Unboxed Tonal Spec Columns balancing wide Full HD / 2K / 4K canvas */}
                <div className="grid grid-cols-1 gap-6 rounded-xl bg-white/60 p-6 backdrop-blur-xs sm:grid-cols-3 lg:col-span-5 2xl:gap-8 2xl:p-8">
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
            <div className="mt-14 pt-6 sm:mt-20 2xl:mt-24 2xl:pt-8">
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
          className="container-custom relative z-20 py-20 sm:py-28 2xl:py-36 3xl:py-44 4xl:py-52"
        >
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
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12 2xl:gap-16 3xl:gap-20">
            <div className="space-y-5 lg:col-span-5 2xl:space-y-6">
              <EditorialMaskReveal>
                <h2 className="heading-display text-foreground">
                  {LANDING_COPY.lab.title}
                </h2>
              </EditorialMaskReveal>
              <p className="max-w-prose text-sm leading-relaxed text-muted-foreground sm:text-base 2xl:text-lg">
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
            <div className="overflow-hidden rounded-xl bg-white/90 lg:col-span-7">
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

                <div className="space-y-6 rounded-lg bg-[#F4F3F0]/75 p-5 sm:p-6 2xl:space-y-7 2xl:p-7">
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

                <div className="pt-1">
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
          className="container-custom relative z-20 scroll-mt-20 py-16 sm:py-24 2xl:py-32 3xl:py-40 4xl:py-48"
        >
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
                    "relative overflow-hidden rounded-xl bg-white/90 transition-colors hover:bg-white",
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
                        "max-w-prose text-sm leading-relaxed text-muted-foreground 2xl:text-[15px] 2xl:leading-relaxed",
                        item.featured && "text-foreground/75 2xl:text-base",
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
          className="container-custom relative z-20 scroll-mt-20 py-16 sm:py-24 2xl:py-32 3xl:py-40 4xl:py-48"
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 2xl:gap-8 3xl:gap-10">
            {/* Creator Dossier */}
            <div className="overflow-hidden rounded-xl bg-white/90 lg:col-span-6">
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

                  <p className="max-w-prose text-sm leading-relaxed text-muted-foreground 2xl:text-[15px] 2xl:leading-relaxed">
                    {LANDING_COPY.creator.bio}
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <a
                      href={CREATOR_GITHUB}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex min-h-[56px] items-center justify-between gap-2 rounded-lg bg-[#F4F3F0]/85 px-4 py-2.5 text-sm transition-colors hover:bg-[#ECEAE5]"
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
                      className="group flex min-h-[56px] items-center justify-between gap-2 rounded-lg bg-[#F4F3F0]/85 px-4 py-2.5 text-sm transition-colors hover:bg-[#ECEAE5]"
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

                  <div className="flex flex-col gap-2.5 rounded-lg bg-[#F4F3F0]/85 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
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
            <div className="relative overflow-hidden rounded-xl bg-[#ECEAE5] lg:col-span-6">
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
                  <p className="max-w-prose text-sm leading-relaxed text-foreground/75 2xl:text-[15px]">
                    {LANDING_COPY.creator.pixDescription}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex flex-col gap-2 rounded-lg bg-white/90 p-4 sm:flex-row sm:items-center sm:justify-between 2xl:p-5">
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
          className="container-custom relative z-20 scroll-mt-20 py-16 sm:py-24 2xl:py-32 3xl:py-40 4xl:py-48"
        >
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
                className="group flex min-h-[56px] w-full max-w-xl items-center justify-between gap-3 rounded-xl bg-white/90 px-5 py-3.5 text-left transition-colors hover:bg-white"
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

            <div className="space-y-3 lg:col-span-7">
              {LANDING_COPY.install.faqs.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={faq.question}
                    className="rounded-xl bg-white/90 px-5 py-4 transition-colors hover:bg-white sm:px-7 2xl:px-8 2xl:py-5"
                  >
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
        <section className="relative mt-8 w-full overflow-hidden bg-[#F4F3F0] 2xl:mt-14">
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
              <EditorialMaskReveal>
                <h2 className="heading-display text-foreground">
                  {LANDING_COPY.finalCta.title}
                </h2>
              </EditorialMaskReveal>
              <p className="mx-auto max-w-prose text-sm leading-relaxed text-foreground/75 sm:text-base 2xl:text-lg">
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

      {/* MONUMENTAL EDITORIAL FOOTER (SAISEI COMPOSITION + GRAINY HORIZON WAVE BACKGROUND) */}
      <footer className="relative flex min-h-[420px] w-full flex-col justify-between overflow-hidden bg-[#F4F3F0] sm:min-h-[480px] lg:min-h-[540px] 2xl:min-h-[620px] 3xl:min-h-[680px]">
        {/* Preserved Full-Bleed Finely-Grained Chromatic Horizon Wave Background */}
        <img
          src={editorialHorizonWave}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom select-none"
        />
        {/* Seamless top feathering into #F4F3F0 paper canvas (zero hard dividing line) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-44 sm:h-52"
          style={{
            background:
              "linear-gradient(180deg, #F4F3F0 0%, rgba(244,243,240,0.88) 32%, rgba(244,243,240,0) 100%)",
          }}
        />
        {/* Measured bottom contrast veil so monumental ivory typography stays crisp */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(0deg, rgba(11,11,12,0.58) 0%, rgba(11,11,12,0.28) 44%, rgba(11,11,12,0) 76%)",
          }}
        />

        {/* Top Editorial Meta Bar (matches SAISEI top-left brand / top-right metadata strip) */}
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
              className="uppercase text-foreground underline-offset-4 transition-opacity hover:opacity-70 hover:underline"
            >
              {LANDING_COPY.footer.openApp}
            </button>
            <a
              href={CREATOR_REPO}
              target="_blank"
              rel="noopener noreferrer"
              className="uppercase text-foreground underline-offset-4 transition-opacity hover:opacity-70 hover:underline"
            >
              {LANDING_COPY.footer.github}
            </a>
            <button
              type="button"
              onClick={() => setPixOpen(true)}
              className="uppercase text-foreground underline-offset-4 transition-opacity hover:opacity-70 hover:underline"
            >
              {LANDING_COPY.footer.pix}
            </button>
          </div>
        </div>

        {/* Lower Monumental Lockup: Oversized Display Wordmark Left + Editorial Colophon Right */}
        <div className="container-custom relative z-10 pb-20 pt-24 sm:pt-28 2xl:pb-24">
          <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:gap-10 2xl:gap-14">
            {/* Oversized Monumental Display Wordmark */}
            <div className="min-w-0 lg:col-span-8 xl:col-span-9">
              <div
                aria-hidden="true"
                className="select-none whitespace-nowrap text-[clamp(2.85rem,11.2vw,5.25rem)] font-semibold leading-[0.86] tracking-[-0.055em] text-[#FAF8F4] drop-shadow-[0_4px_24px_rgba(11,11,12,0.22)] lg:text-[clamp(4.4rem,7.8vw,10.25rem)]"
              >
                {LANDING_COPY.brand}
              </div>
            </div>

            {/* Right Editorial Colophon & Micro Action (mirrors SAISEI right column) */}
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
                  onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                  className="inline-flex items-center gap-1 uppercase text-[#FAF8F4] underline-offset-4 transition-opacity hover:opacity-75 hover:underline"
                >
                  <span>{LANDING_COPY.footer.backToTop}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </footer>

      <PixSupportModal open={pixOpen} onClose={() => setPixOpen(false)} />
      <BackToTop />
    </div>
  );
}
