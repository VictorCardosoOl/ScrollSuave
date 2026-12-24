import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { ArchiveLine } from "@/components/motion/ArchiveLine";
import { useLenis } from "@/components/motion/ScrollContext";
import { EasingCurvePreview } from "@/components/EasingCurvePreview";
import { Reveal } from "@/components/ui/Reveal";
import { Tilt } from "@/components/ui/Tilt";
import { LANDING_COPY, type LandingFeature } from "@/lib/landingContent";
import { cn } from "@/lib/utils";
import auraMeshWash from "@/assets/images/aura_mesh_wash_1797104001700.jpg";

const HAS_MATCH_MEDIA =
  typeof window !== "undefined" && typeof window.matchMedia === "function";

if (HAS_MATCH_MEDIA) {
  gsap.registerPlugin(ScrollTrigger);
}

interface FeaturesSplitShowcaseProps {
  index: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  items: readonly LandingFeature[];
  onOpenApp: () => void;
}

/**
 * Apple / macOS-Style Sticky Scrollytelling Showcase (`FeaturesSplitShowcase`):
 * - Desktop (`lg:sticky lg:top-24`): compositor-native sticky frosted-glass macOS Telemetry Window
 *   on the left while the right column scrolls through all 6 feature cards.
 * - Master GSAP `ScrollTrigger` (`scrub: 1`) smoothly zooms the stage (`scale: 0.96 -> 1.015`),
 *   drifts the ambient mesh light, scrubs the progress filament (`scaleX`), and morphs the active
 *   curve graph & metric readout across all 6 features in direct sync with scroll progress.
 */
export default function FeaturesSplitShowcase({
  index,
  eyebrow,
  title,
  subtitle,
  items,
  onOpenApp,
}: FeaturesSplitShowcaseProps) {
  const lenis = useLenis();
  const sectionRef = useRef<HTMLElement | null>(null);
  const rightColRef = useRef<HTMLDivElement | null>(null);
  const stageWindowRef = useRef<HTMLDivElement | null>(null);
  const stageAuraRef = useRef<HTMLImageElement | null>(null);
  const stageProgressBarRef = useRef<HTMLDivElement | null>(null);
  const stageContentRef = useRef<HTMLDivElement | null>(null);
  const navItemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const activeIdxRef = useRef<number>(0);

  const [activeIdx, setActiveIdx] = useState<number>(0);

  const syncStageToIndex = useCallback(
    (nextIdx: number, prefersReduced: boolean) => {
      const prevIdx = activeIdxRef.current;
      if (nextIdx === prevIdx || !items[nextIdx]) return;
      activeIdxRef.current = nextIdx;
      setActiveIdx(nextIdx);

      const prevBtn = navItemRefs.current[prevIdx];
      const nextBtn = navItemRefs.current[nextIdx];

      if (prevBtn) {
        gsap.to(prevBtn, {
          opacity: 0.34,
          x: 0,
          duration: prefersReduced ? 0 : 0.32,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
      if (nextBtn) {
        gsap.fromTo(
          nextBtn,
          { opacity: 0.34, x: -5 },
          {
            opacity: 1,
            x: 0,
            duration: prefersReduced ? 0 : 0.42,
            ease: "expo.out",
            overwrite: "auto",
          },
        );
      }
      if (!prefersReduced && stageContentRef.current) {
        gsap.fromTo(
          stageContentRef.current,
          { opacity: 0.5, y: 7, scale: 0.985 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.42,
            ease: "expo.out",
            overwrite: "auto",
          },
        );
      }
    },
    [items],
  );

  useEffect(() => {
    if (!HAS_MATCH_MEDIA) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rightCol = rightColRef.current;
    if (!rightCol) return;

    navItemRefs.current.forEach((btn, idx) => {
      if (!btn) return;
      gsap.set(btn, { opacity: idx === 0 ? 1 : 0.34, x: 0 });
    });

    // Reliable viewport-center scroll tracker so active stage (01..06) & progress bar
    // update deterministically across native wheel, Lenis glide, and reduced-motion modes
    const updateFromScroll = () => {
      const rect = rightCol.getBoundingClientRect();
      const viewportAnchor = window.innerHeight * 0.46;
      const rawProgress =
        rect.height <= 1
          ? 0
          : (viewportAnchor - rect.top) / Math.max(1, rect.height - 160);
      const progress = Math.max(0, Math.min(1, rawProgress));

      if (prefersReduced && stageProgressBarRef.current) {
        stageProgressBarRef.current.style.transform = `scaleX(${Math.max(0.16, progress)})`;
      }

      // Pick the card closest to the viewport reading focal line
      let bestIdx = 0;
      let bestDist = Number.POSITIVE_INFINITY;
      cardRefs.current.forEach((card, idx) => {
        if (!card) return;
        const cRect = card.getBoundingClientRect();
        const center = cRect.top + cRect.height * 0.5;
        const dist = Math.abs(center - viewportAnchor);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });

      syncStageToIndex(bestIdx, prefersReduced);
    };

    window.addEventListener("scroll", updateFromScroll, { passive: true });
    window.addEventListener("resize", updateFromScroll, { passive: true });
    updateFromScroll();

    const mm = gsap.matchMedia();

    if (!prefersReduced) {
      mm.add("(min-width: 1024px)", () => {
        const ctx = gsap.context(() => {
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: rightCol,
              start: "top 65%",
              end: "bottom 45%",
              scrub: 1,
            },
          });

          if (stageWindowRef.current) {
            tl.fromTo(
              stageWindowRef.current,
              { scale: 0.96, y: 12 },
              { scale: 1.015, y: -6, ease: "none" },
              0,
            );
          }

          if (stageAuraRef.current) {
            tl.fromTo(
              stageAuraRef.current,
              { scale: 1, xPercent: -5 },
              { scale: 1.09, xPercent: 5, ease: "none" },
              0,
            );
          }

          if (stageProgressBarRef.current) {
            tl.fromTo(
              stageProgressBarRef.current,
              { scaleX: 0.16 },
              { scaleX: 1, ease: "none" },
              0,
            );
          }
        }, sectionRef);

        ScrollTrigger.refresh();
        return () => ctx.revert();
      });
    }

    return () => {
      window.removeEventListener("scroll", updateFromScroll);
      window.removeEventListener("resize", updateFromScroll);
      mm.revert();
    };
  }, [items, syncStageToIndex]);

  const scrollToCard = (idx: number) => {
    const el = cardRefs.current[idx];
    if (!el) return;
    const prefersReduced =
      HAS_MATCH_MEDIA &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    syncStageToIndex(idx, prefersReduced);
    if (lenis && !prefersReduced) {
      lenis.scrollTo(el, { offset: -120, duration: 1.05 });
    } else {
      el.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "center" });
    }
  };

  const currentItem = items[activeIdx] ?? items[0];

  return (
    <section
      ref={sectionRef}
      id="recursos"
      className="container-custom relative z-20 scroll-mt-20 py-16 sm:py-24 2xl:py-32 3xl:py-40 4xl:py-48"
    >
      <ArchiveLine index={index} label={eyebrow} className="mb-10 2xl:mb-14" />

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12 2xl:gap-16 3xl:gap-20">
        {/* Left Compositor-Sticky Scrollytelling macOS Stage (Desktop >= 1024px) */}
        <div className="space-y-6 lg:sticky lg:top-24 lg:col-span-5 lg:self-start 2xl:space-y-8">
          <div className="space-y-3.5">
            <Reveal variant="clip">
              <h2 className="heading-display text-foreground">{title}</h2>
            </Reveal>
            <Reveal variant="translate" delay={90}>
              <p className="max-w-prose text-sm leading-relaxed text-muted-foreground sm:text-base 2xl:text-lg">
                {subtitle}
              </p>
            </Reveal>
          </div>

          {/* Frosted-Glass macOS Scrollytelling Mockup Window (scrub: 1) */}
          {currentItem && (
            <div
              ref={stageWindowRef}
              className="relative hidden overflow-hidden rounded-2xl border border-white/85 bg-white/74 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_24px_52px_-22px_rgba(11,11,12,0.16)] ring-1 ring-black/[0.06] backdrop-blur-2xl will-change-transform lg:block"
            >
              <img
                ref={stageAuraRef}
                src={auraMeshWash}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="pointer-events-none absolute -inset-4 h-[116%] w-[116%] object-cover object-right opacity-70 select-none will-change-transform"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(115deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.8) 58%, rgba(255,255,255,0.42) 100%)",
                }}
              />

              {/* macOS Window Titlebar */}
              <div className="relative z-10 flex items-center justify-between border-b border-black/[0.06] bg-white/55 px-4 py-2.5 backdrop-blur-md">
                <div aria-hidden="true" className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E85D43]/75" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#D96B96]/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#8A7AE8]/75" />
                </div>
                <span className="font-mono text-[10px] font-medium tracking-[0.12em] text-foreground/60">
                  {LANDING_COPY.features.stageWindowTitle}
                </span>
                <span className="font-mono text-[10px] font-semibold tabular-nums text-[#E85D43]">
                  {currentItem.index}/{String(items.length).padStart(2, "0")}
                </span>
              </div>

              {/* Dynamic Morphing Stage Body */}
              <div
                ref={stageContentRef}
                className="relative z-10 space-y-4 p-5 will-change-transform 2xl:p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#E85D43]">
                    {LANDING_COPY.features.focusBadge} · {currentItem.index}
                  </span>
                  <span className="rounded-full border border-black/[0.07] bg-white/85 px-2.5 py-0.5 font-mono text-[10px] font-medium text-foreground/80 shadow-2xs">
                    {currentItem.stageMetric}
                  </span>
                </div>

                <div className="text-base font-semibold tracking-[-0.025em] text-foreground 2xl:text-lg">
                  {currentItem.title}
                </div>

                <div className="flex items-center justify-between gap-4 rounded-xl border border-black/[0.06] bg-[#F4F3F0]/75 p-3">
                  <div className="space-y-0.5">
                    <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                      {currentItem.stageMode}
                    </div>
                    <div className="font-mono text-xs font-semibold text-foreground">
                      {currentItem.stageMetric}
                    </div>
                  </div>
                  <div className="w-[152px] shrink-0">
                    <EasingCurvePreview
                      mode={currentItem.stageMode}
                      tailToHeadRatio={currentItem.stageRatio}
                      enabled={true}
                      width={152}
                      height={52}
                    />
                  </div>
                </div>

                {/* Scrubbed Scroll Progress Filament */}
                <div className="space-y-1.5 pt-0.5">
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-foreground/55">
                    <span>{LANDING_COPY.features.stageProgressLabel}</span>
                    <span className="tabular-nums">
                      {currentItem.index} / {String(items.length).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="h-[3px] w-full overflow-hidden rounded-full bg-foreground/10">
                    <div
                      ref={stageProgressBarRef}
                      style={{ transform: "scaleX(0.16)" }}
                      className="bg-editorial-gradient h-full w-full origin-left rounded-full will-change-transform"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Synchronized Chapter Index Rail */}
          <div
            aria-label={eyebrow}
            className="hidden flex-col divide-y divide-foreground/10 border-y border-foreground/10 lg:flex"
          >
            {items.map((item, idx) => (
              <button
                key={item.index}
                ref={(el) => {
                  navItemRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => scrollToCard(idx)}
                className="group flex min-h-[42px] items-center justify-between gap-3 py-2 text-left text-xs font-medium text-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring 2xl:text-[13px]"
              >
                <span className="flex items-center gap-3">
                  <span className="font-mono text-[11px] font-semibold text-[#E85D43]">
                    {item.index}
                  </span>
                  <span>{item.title}</span>
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
              </button>
            ))}
          </div>
        </div>

        {/* Right Scrolling Column: Staggered (0.095s) Frosted-Glass Feature Cards */}
        <div
          ref={rightColRef}
          className="flex flex-col gap-5 lg:col-span-7 2xl:gap-7"
        >
          {items.map((item, idx) => (
            <article
              key={item.index}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              data-feature-idx={idx}
              className="scroll-mt-28"
            >
              <Reveal variant="translate" delay={(idx % 3) * 95}>
                <Tilt maxTilt={2.5}>
                  <button
                    type="button"
                    onClick={onOpenApp}
                    className={cn(
                      "group relative flex min-h-[215px] w-full cursor-pointer flex-col justify-between overflow-hidden rounded-xl border border-white/80 bg-white/75 p-7 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_12px_30px_-16px_rgba(11,11,12,0.08)] ring-1 ring-black/[0.06] backdrop-blur-xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white/90 hover:ring-black/[0.13] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-9 2xl:min-h-[250px] 2xl:p-11",
                    )}
                  >
                    {item.featured && (
                      <>
                        <img
                          src={auraMeshWash}
                          alt=""
                          aria-hidden="true"
                          loading="lazy"
                          decoding="async"
                          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-75 transition-transform duration-700 ease-out select-none will-change-transform group-hover:scale-[1.04]"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0"
                          style={{
                            background:
                              "linear-gradient(100deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.78) 55%, rgba(255,255,255,0.34) 100%)",
                          }}
                        />
                      </>
                    )}

                    <div className="relative z-10 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs font-semibold text-[#E85D43] 2xl:text-[13px]">
                          {item.index}
                        </span>
                        <span className="rounded-full border border-black/[0.07] bg-white/80 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-foreground/70 backdrop-blur-md">
                          {item.stageMetric}
                        </span>
                      </div>

                      <span
                        aria-hidden="true"
                        className="flex h-8 w-8 translate-y-1 items-center justify-center rounded-full border border-black/[0.08] bg-white/90 text-foreground opacity-0 shadow-xs transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:bg-[#0B0B0C] group-hover:text-white group-hover:opacity-100"
                      >
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </span>
                    </div>

                    <div className="relative z-10 mt-7 space-y-2.5">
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
                      <p className="max-w-prose text-sm leading-relaxed text-muted-foreground transition-colors duration-400 group-hover:text-foreground/80 2xl:text-base">
                        {item.description}
                      </p>
                    </div>
                  </button>
                </Tilt>
              </Reveal>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
