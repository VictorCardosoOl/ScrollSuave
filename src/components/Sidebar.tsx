import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Coffee, Globe } from "lucide-react";
import { LANDING_COPY } from "@/lib/landingContent";
import { cn } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settingsStore";
import { setLanguage, SUPPORTED_LANGS, type Lang } from "@/i18n";
import { tauri } from "@/lib/tauri";
import { FlagIcon } from "@/components/FlagIcon";
import { Button } from "@/components/ui/button";
import { FlipLink } from "@/components/ui/FlipLink";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { TABS, type TabKey } from "@/components/navTabs";

export type { TabKey } from "@/components/navTabs";

interface SidebarProps {
  active: TabKey;
  onChange: (key: TabKey) => void;
  onOpenPix?: () => void;
  onOpenLanding?: () => void;
  t: (key: string) => string;
}

/**
 * Architectural Editorial Top Navigation Bar (md+):
 * Inspired by minimalist gallery & editorial mastheads — crisp monochrome mark,
 * single-row horizontal navigation with obsidian active rule, compact language
 * selector, and solid obsidian Pix action.
 */
export function Sidebar({ active, onChange, onOpenPix, onOpenLanding, t }: SidebarProps) {
  return (
    <header className="sticky top-0 z-30 hidden w-full bg-[#F4F3F0]/92 shadow-[0_8px_24px_-16px_rgba(11,11,12,0.14)] backdrop-blur-md md:block">
      <div className="container-custom flex h-16 items-center justify-between gap-3 2xl:h-[72px] 3xl:h-20">
        {/* Monochrome Architectural Brand Mark */}
        <div className="flex shrink-0 items-center gap-2.5">
          <div
            aria-hidden="true"
            className="flex items-center gap-0.5 text-[#0B0B0C]"
          >
            <span className="h-3.5 w-1.5 rounded-full bg-current" />
            <span className="h-3.5 w-3.5 rounded-full bg-current" />
          </div>
          <span className="text-sm font-semibold tracking-[-0.03em] text-foreground">
            SmoothScroll
          </span>
        </div>

        {/* Horizontal Editorial Navigation Links */}
        <nav
          aria-label={t("sidebar.tabs_aria")}
          className="flex min-w-0 items-center gap-0.5 lg:gap-1"
        >
          {TABS.map((tab) => {
            const isActive = active === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onChange(tab.key)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "group relative flex h-16 shrink-0 items-center px-2 text-xs font-medium tracking-[-0.01em] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring lg:px-3 lg:text-[13px]",
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <FlipLink text={t(tab.labelKey)} className="whitespace-nowrap" />
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="bg-editorial-gradient absolute bottom-0 left-2 right-2 h-[2px] lg:left-3 lg:right-3"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Landing Switcher + Language + Pix Support */}
        <SidebarActions
          t={t}
          onOpenLanding={onOpenLanding}
          onPixClick={() => {
            if (onOpenPix) {
              onOpenPix();
            } else {
              onChange("about");
            }
          }}
        />
      </div>
    </header>
  );
}

function SidebarActions({
  t,
  onOpenLanding,
  onPixClick,
}: {
  t: (key: string) => string;
  onOpenLanding?: () => void;
  onPixClick: () => void;
}) {
  const settings = useSettingsStore((s) => s.settings);
  const patch = useSettingsStore((s) => s.patch);
  const [trusted, setTrusted] = useState(false);

  useEffect(() => {
    if (typeof tauri.isTrustedDevice === "function") {
      void tauri
        .isTrustedDevice()
        .then(setTrusted)
        .catch(() => {
          // ignore — show the button when the check is unavailable
        });
    }
  }, []);

  if (!settings) return null;

  const onLangChange = async (next: Lang) => {
    setLanguage(next);
    patch({ language: next });
    try {
      await tauri.changeLanguage(next);
    } catch (e) {
      console.error("changeLanguage failed", e);
    }
  };

  const currentLang = settings.language as Lang;

  return (
    <div className="flex shrink-0 items-center gap-2">
      {onOpenLanding && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-9 min-h-[36px] gap-1.5 rounded-md px-2.5 text-xs font-medium"
          onClick={onOpenLanding}
          title={LANDING_COPY.nav.backToSite}
        >
          <Globe className="h-3.5 w-3.5 shrink-0" />
          <span className="hidden whitespace-nowrap xl:inline">
            {LANDING_COPY.nav.backToSite}
          </span>
        </Button>
      )}
      <Select
        value={currentLang}
        onValueChange={(v) => void onLangChange(v as Lang)}
      >
        <SelectTrigger
          aria-label={t("section.language")}
          className="h-9 w-auto gap-1.5 rounded-md border-foreground/15 bg-white/80 px-2.5 text-xs hover:border-foreground/35"
        >
          <div className="flex items-center gap-1.5">
            <FlagIcon lang={currentLang} />
            <span className="hidden whitespace-nowrap xl:inline">
              {t(`language.${currentLang}`)}
            </span>
          </div>
        </SelectTrigger>
        <SelectContent
          position="popper"
          sideOffset={6}
          className="z-[9995] max-h-[280px] bg-popover backdrop-blur-none"
        >
          {SUPPORTED_LANGS.map((l) => (
            <SelectItem key={l} value={l}>
              <div className="flex items-center gap-2">
                <FlagIcon lang={l} />
                <span>{t(`language.${l}`)}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {!trusted && (
        <Button
          type="button"
          variant="default"
          size="sm"
          className="h-9 min-h-[36px] gap-1.5 rounded-md px-3 text-xs font-medium"
          onClick={onPixClick}
          title={t("support.buy_me_a_coffee")}
        >
          <Coffee className="h-3.5 w-3.5 shrink-0" />
          <span className="hidden whitespace-nowrap lg:inline">
            {t("support.buy_me_a_coffee")}
          </span>
        </Button>
      )}
    </div>
  );
}
