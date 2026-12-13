import type { ReactNode } from "react";
import { ArchiveLine } from "@/components/motion/ArchiveLine";
import auraMeshWash from "@/assets/images/aura_mesh_wash_1797104001700.jpg";

interface TabContentProps {
  index?: string;
  title?: string;
  description?: string;
  /** Kept for compatibility; scrolling is managed by the unified Lenis container. */
  scrollable?: boolean;
  children: ReactNode;
}

/**
 * Architectural Editorial Tab Section Layout:
 * Open gallery hero header softly illuminated by our bespoke grainy
 * coral-rose-violet aura wash, crisp obsidian fluid display heading,
 * restrained 65ch lead copy, and numbered ArchiveLine hairline divider.
 */
export function TabContent({
  index,
  title,
  description,
  children,
}: TabContentProps) {
  return (
    <div className="flex w-full min-w-0 flex-col gap-6 sm:gap-7 2xl:gap-9">
      {(title || description) && (
        <header className="relative overflow-hidden rounded-lg border border-foreground/10 bg-[#F4F3F0] px-5 py-7 sm:px-8 sm:py-9 2xl:px-12 2xl:py-12 3xl:px-14 3xl:py-14">
          {/* Bespoke Finely-Grained Chromatic Aura Backdrop */}
          <img
            src={auraMeshWash}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-90 select-none"
          />
          {/* Subtle left legibility mist so obsidian typography stays razor-sharp */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(95deg, rgba(244,243,240,0.88) 0%, rgba(244,243,240,0.62) 52%, rgba(244,243,240,0.12) 100%)",
            }}
          />

          <div className="relative z-10 space-y-3 2xl:space-y-4">
            {index && (
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-[11px] font-semibold tracking-[0.18em] text-foreground/70 tabular-nums 2xl:text-xs">
                  {index}
                </span>
                {/* Signature 3-dot palette stamp inspired by archival prints */}
                <span aria-hidden="true" className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#E85D43]" />
                  <span className="h-2 w-2 rounded-full bg-[#D96B96]" />
                  <span className="h-2 w-2 rounded-full bg-[#8A7AE8]" />
                </span>
              </div>
            )}

            {title && (
              <h1 className="heading-display text-foreground">{title}</h1>
            )}
            {description && (
              <p className="max-w-[60ch] text-sm leading-relaxed text-foreground/75 sm:text-[0.95rem] 2xl:text-base">
                {description}
              </p>
            )}
            <div className="pt-2">
              <ArchiveLine />
            </div>
          </div>
        </header>
      )}
      <div className="flex w-full min-w-0 flex-col gap-4 sm:gap-5 2xl:gap-6">
        {children}
      </div>
    </div>
  );
}
