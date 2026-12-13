import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { Coffee, X } from "lucide-react";
import { TABS, type TabKey } from "@/components/navTabs";
import { useLenis } from "@/components/motion/ScrollContext";
import { useSettingsStore } from "@/stores/settingsStore";
import { setLanguage, SUPPORTED_LANGS, type Lang } from "@/i18n";
import { tauri } from "@/lib/tauri";
import { FlagIcon } from "@/components/FlagIcon";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface StaggeredMenuProps {
  open: boolean;
  onClose: () => void;
  active: TabKey;
  onChange: (key: TabKey) => void;
  onOpenPix: () => void;
  t: (key: string) => string;
}

const EASE_DRAWER: [number, number, number, number] = [0.76, 0, 0.24, 1];

/**
 * 2-Layer Archival Editorial Slide-Out Drawer (Mobile Navigation < 768px):
 * - Layer 1: Obsidian Ink backing curtain (#0B0B0C)
 * - Layer 2: Archival Alabaster panel (#F4F3F0) staggered by 0.08s
 * - Numbered tabs (01..07), >= 44px touch targets, Language selector, Pix shortcut
 */
export function StaggeredMenu({
  open,
  onClose,
  active,
  onChange,
  onOpenPix,
  t,
}: StaggeredMenuProps) {
  const lenis = useLenis();
  const settings = useSettingsStore((s) => s.settings);
  const patch = useSettingsStore((s) => s.patch);
  const [version, setVersion] = useState("");
  const [trusted, setTrusted] = useState(false);

  useEffect(() => {
    if (typeof tauri.appVersion === "function") {
      void tauri
        .appVersion()
        .then(setVersion)
        .catch(() => {
          // ignore in non-tauri test environments
        });
    }
    if (typeof tauri.isTrustedDevice === "function") {
      void tauri
        .isTrustedDevice()
        .then(setTrusted)
        .catch(() => {
          // ignore
        });
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      lenis?.start();
    };
  }, [open, onClose, lenis]);

  const onLangChange = async (next: Lang) => {
    setLanguage(next);
    patch({ language: next });
    try {
      await tauri.changeLanguage(next);
    } catch (e) {
      console.error("changeLanguage failed", e);
    }
  };

  if (typeof document === "undefined") return null;

  const currentLang = (settings?.language ?? "pt-BR") as Lang;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t("sidebar.tabs_aria")}
          className="fixed inset-0 z-[9990] flex justify-end md:hidden"
        >
          {/* Scrim Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0B0B0C]/35 backdrop-blur-xs"
          />

          {/* Layer 1: Obsidian Backing Curtain */}
          <motion.div
            aria-hidden="true"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.45, ease: EASE_DRAWER }}
            className="fixed inset-y-0 right-0 z-[9991] w-full max-w-[332px] bg-[#0B0B0C] will-change-transform"
          />

          {/* Layer 2: Archival Paper Drawer Panel */}
          <motion.nav
            aria-label={t("sidebar.tabs_aria")}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.45, delay: 0.08, ease: EASE_DRAWER }}
            className="relative z-[9992] flex h-full w-full max-w-[320px] flex-col border-l border-foreground/15 bg-[#F4F3F0] text-foreground shadow-2xl will-change-transform"
          >
            {/* Signature Gradient Hairline */}
            <div
              aria-hidden="true"
              className="bg-editorial-gradient h-[2px] w-full shrink-0"
            />

            <div className="flex h-14 shrink-0 items-center justify-between border-b border-foreground/10 px-5">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  aria-hidden="true"
                  className="flex items-center gap-0.5 text-[#0B0B0C]"
                >
                  <span className="h-3 w-1 rounded-full bg-current" />
                  <span className="h-3 w-3 rounded-full bg-current" />
                </span>
                <span className="truncate text-sm font-semibold tracking-[-0.03em]">
                  SmoothScroll
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t("common.close")}
                className="group flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-foreground/15 bg-white text-foreground transition-colors hover:border-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-white focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90" />
              </button>
            </div>

            <div
              data-lenis-prevent
              className="flex-1 overflow-y-auto px-4 py-3"
            >
              <div className="flex flex-col divide-y divide-foreground/10">
                {TABS.map((tab, index) => {
                  const isActive = active === tab.key;
                  const num = String(index + 1).padStart(2, "0");
                  return (
                    <motion.button
                      key={tab.key}
                      type="button"
                      initial={{ opacity: 0, x: 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.32,
                        delay: 0.14 + index * 0.035,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      onClick={() => {
                        onChange(tab.key);
                        onClose();
                      }}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "flex min-h-[50px] w-full items-center gap-3 px-2 py-2.5 text-left text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isActive
                          ? "font-semibold text-foreground"
                          : "font-medium text-foreground/75 hover:text-foreground",
                      )}
                    >
                      <span
                        className={cn(
                          "w-6 shrink-0 font-mono text-[11px] tabular-nums",
                          isActive
                            ? "font-semibold text-[#E85D43]"
                            : "text-muted-foreground",
                        )}
                      >
                        {num}
                      </span>
                      <span
                        className={cn(
                          "shrink-0",
                          isActive ? "text-foreground" : "text-muted-foreground",
                        )}
                      >
                        {tab.icon}
                      </span>
                      <span className="min-w-0 flex-1 truncate">
                        {t(tab.labelKey)}
                      </span>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="bg-editorial-gradient h-2 w-2 shrink-0 rounded-full"
                        />
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div className="shrink-0 space-y-3 border-t border-foreground/10 bg-white/80 px-4 py-4 pb-safe">
              {!trusted && (
                <Button
                  type="button"
                  className="w-full justify-center gap-2"
                  onClick={() => {
                    onClose();
                    onOpenPix();
                  }}
                >
                  <Coffee className="h-4 w-4 shrink-0" />
                  <span className="truncate">{t("support.buy_me_a_coffee")}</span>
                </Button>
              )}

              {settings && (
                <Select
                  value={currentLang}
                  onValueChange={(v) => void onLangChange(v as Lang)}
                >
                  <SelectTrigger
                    aria-label={t("section.language")}
                    className="h-11 w-full rounded-md border-foreground/15 bg-white px-3 text-sm"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <FlagIcon lang={currentLang} />
                      <span className="truncate">{t(`language.${currentLang}`)}</span>
                    </div>
                  </SelectTrigger>
                  <SelectContent className="z-[9995] bg-popover backdrop-blur-none">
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
              )}

              {version && (
                <div className="pt-0.5 text-center font-mono text-[11px] tabular-nums text-muted-foreground">
                  v{version}
                </div>
              )}
            </div>
          </motion.nav>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
