import { useEffect, useRef } from "react";
import gsap from "gsap";
import { Plus } from "lucide-react";
import type { LandingFaqItem } from "@/lib/landingContent";

interface EditorialFaqAccordionProps {
  faqs: readonly LandingFaqItem[];
}

const FAQ_TAGS: readonly (readonly string[])[] = [
  ["60–240 HZ", "VSYNC ADAPTATIVO", "RUST ENGINE"],
  ["0 MS LATÊNCIA", "TELA CHEIA", "PERFIS POR APP"],
  ["TOUCHPAD NATIVO", "RODA DO MOUSE", "WINDOWS 10/11"],
  ["CÓDIGO ABERTO", "ZERO TELEMETRIA", "PIX 11977440146"],
];

/**
 * GSAP Real-Height Editorial Accordion (`EditorialFaqAccordion`):
 * - Tracks open index via `useRef<number | null>(0)` (zero React list re-renders on toggle)
 * - Measures real `offsetHeight`, opens with `power3.out` (`0.5s`) and closes with `power3.in` (`0.45s`) + `display: none`
 * - Rotates `+` icon `45deg` into `×` (`0.35s`) with inverted circle contrast, shifts active title `x: 12`,
 *   and staggers internal tags (`stagger: 0.04`, `delay: 0.2`).
 */
export default function EditorialFaqAccordion({
  faqs,
}: EditorialFaqAccordionProps) {
  const openIndexRef = useRef<number | null>(0);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const titleRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const iconBadgeRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const iconSvgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const innerRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    // Initialize Item 0 open and others collapsed without React re-render
    panelRefs.current.forEach((panel, idx) => {
      if (!panel) return;
      const isInitialOpen = idx === 0;
      gsap.set(panel, {
        display: isInitialOpen ? "block" : "none",
        height: isInitialOpen ? "auto" : 0,
        opacity: isInitialOpen ? 1 : 0,
      });
      const titleEl = titleRefs.current[idx];
      const badgeEl = iconBadgeRefs.current[idx];
      const svgEl = iconSvgRefs.current[idx];
      if (titleEl) gsap.set(titleEl, { x: isInitialOpen ? 12 : 0 });
      if (svgEl) gsap.set(svgEl, { rotate: isInitialOpen ? 45 : 0 });
      if (badgeEl) {
        badgeEl.dataset.open = isInitialOpen ? "true" : "false";
      }
    });
  }, []);

  const toggleIndex = (idx: number) => {
    const prefersReduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const currentOpen = openIndexRef.current;
    const isClosingCurrent = currentOpen === idx;

    const closeItem = (targetIdx: number) => {
      const panel = panelRefs.current[targetIdx];
      const btn = buttonRefs.current[targetIdx];
      const title = titleRefs.current[targetIdx];
      const badge = iconBadgeRefs.current[targetIdx];
      const svg = iconSvgRefs.current[targetIdx];

      if (btn) btn.setAttribute("aria-expanded", "false");
      if (badge) badge.dataset.open = "false";

      if (title) {
        gsap.to(title, {
          x: 0,
          duration: prefersReduced ? 0 : 0.35,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
      if (svg) {
        gsap.to(svg, {
          rotate: 0,
          duration: prefersReduced ? 0 : 0.35,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
      if (panel) {
        if (prefersReduced) {
          gsap.set(panel, { height: 0, opacity: 0, display: "none" });
        } else {
          gsap.to(panel, {
            height: 0,
            opacity: 0,
            duration: 0.45,
            ease: "power3.in",
            overwrite: "auto",
            onComplete: () => {
              gsap.set(panel, { display: "none" });
            },
          });
        }
      }
    };

    const openItem = (targetIdx: number) => {
      const panel = panelRefs.current[targetIdx];
      const inner = innerRefs.current[targetIdx];
      const btn = buttonRefs.current[targetIdx];
      const title = titleRefs.current[targetIdx];
      const badge = iconBadgeRefs.current[targetIdx];
      const svg = iconSvgRefs.current[targetIdx];

      if (btn) btn.setAttribute("aria-expanded", "true");
      if (badge) badge.dataset.open = "true";

      if (title) {
        gsap.to(title, {
          x: 12,
          duration: prefersReduced ? 0 : 0.45,
          ease: "power3.out",
          overwrite: "auto",
        });
      }
      if (svg) {
        gsap.to(svg, {
          rotate: 45,
          duration: prefersReduced ? 0 : 0.35,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
      if (panel && inner) {
        gsap.set(panel, { display: "block" });
        const targetHeight = inner.offsetHeight;

        if (prefersReduced) {
          gsap.set(panel, { height: "auto", opacity: 1 });
        } else {
          gsap.fromTo(
            panel,
            { height: 0, opacity: 0 },
            {
              height: targetHeight,
              opacity: 1,
              duration: 0.5,
              ease: "power3.out",
              overwrite: "auto",
              onComplete: () => {
                gsap.set(panel, { height: "auto" });
              },
            },
          );

          const tags = inner.querySelectorAll("[data-faq-tag]");
          if (tags.length > 0) {
            gsap.fromTo(
              tags,
              { opacity: 0, y: 10, scale: 0.92 },
              {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.38,
                stagger: 0.04,
                delay: 0.2,
                ease: "power3.out",
                overwrite: "auto",
              },
            );
          }
        }
      }
    };

    if (isClosingCurrent) {
      closeItem(idx);
      openIndexRef.current = null;
      return;
    }

    if (currentOpen !== null) {
      closeItem(currentOpen);
    }
    openItem(idx);
    openIndexRef.current = idx;
  };

  return (
    <div className="space-y-3">
      {faqs.map((faq, idx) => {
        const tags = FAQ_TAGS[idx] ?? ["SMOOTHSCROLL", "WINDOWS"];
        return (
          <div
            key={faq.question}
            className="rounded-xl border border-foreground/10 bg-white/90 px-5 py-4 transition-colors duration-300 hover:border-foreground/20 hover:bg-white sm:px-7 2xl:px-8 2xl:py-5"
          >
            <button
              ref={(el) => {
                buttonRefs.current[idx] = el;
              }}
              type="button"
              aria-expanded={idx === 0}
              onClick={() => toggleIndex(idx)}
              className="group flex min-h-[46px] w-full items-center justify-between gap-4 text-left text-sm font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-base 2xl:text-lg"
            >
              <span
                ref={(el) => {
                  titleRefs.current[idx] = el;
                }}
                className="inline-block pr-2"
              >
                {faq.question}
              </span>
              <span
                ref={(el) => {
                  iconBadgeRefs.current[idx] = el;
                }}
                data-open={idx === 0 ? "true" : "false"}
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-foreground/15 bg-[#F4F3F0] text-foreground transition-colors duration-300 data-[open=true]:border-[#0B0B0C] data-[open=true]:bg-[#0B0B0C] data-[open=true]:text-white group-hover:border-[#0B0B0C]"
              >
                <Plus
                  ref={(el) => {
                    iconSvgRefs.current[idx] = el;
                  }}
                  className="h-4 w-4"
                />
              </span>
            </button>

            <div
              ref={(el) => {
                panelRefs.current[idx] = el;
              }}
              className="overflow-hidden"
            >
              <div
                ref={(el) => {
                  innerRefs.current[idx] = el;
                }}
                className="space-y-3.5 pl-3 pt-3 pb-1"
              >
                <p className="max-w-prose text-sm leading-relaxed text-muted-foreground 2xl:text-[15px] 2xl:leading-relaxed">
                  {faq.answer}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      data-faq-tag
                      className="rounded-full border border-foreground/10 bg-[#F4F3F0] px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-[0.12em] text-foreground/70"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
