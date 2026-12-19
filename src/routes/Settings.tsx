import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Coffee, Globe, Menu, X } from "lucide-react";
import { LANDING_COPY } from "@/lib/landingContent";
import { listen } from "@tauri-apps/api/event";
import { useSettingsStore } from "@/stores/settingsStore";
import { applyTheme } from "@/lib/theme";
import { tauri, type AppSettings } from "@/lib/tauri";
import { Sidebar, type TabKey } from "@/components/Sidebar";
import { TABS } from "@/components/navTabs";
import { WindowChrome } from "@/components/WindowChrome";
import { ScrollProvider, useLenis } from "@/components/motion/ScrollContext";
import { GrainBackground } from "@/components/motion/GrainBackground";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { BackToTop } from "@/components/motion/BackToTop";
import { StaggeredMenu } from "@/components/motion/StaggeredMenu";
import { EnableHeader } from "@/components/settings/EnableHeader";
import { AdvancedScrollSection } from "@/components/settings/AdvancedScrollSection";
import { AppearanceSection } from "@/components/settings/AppearanceSection";
import { DirectionSection } from "@/components/settings/DirectionSection";
import { TouchpadSection } from "@/components/settings/TouchpadSection";
import { ExcludedAppsSection } from "@/components/settings/AppProfilesSection";
import { ProfilesSection } from "@/components/settings/ProfilesSection";
import { MonitorProfiles } from "@/components/settings/MonitorProfiles";
import { BehaviorSection } from "@/components/settings/BehaviorSection";
import { GameModeSection } from "@/components/settings/GameModeSection";
import { AboutSection } from "@/components/settings/AboutSection";
import { SupportSection } from "@/components/settings/SupportSection";
import { PixSupportModal } from "@/components/settings/PixSupportModal";
import { BackupSection } from "@/components/settings/BackupSection";
import { TabContent } from "@/components/settings/TabContent";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";
import { CheatSheetOverlay } from "@/components/CheatSheetOverlay";
import { WhatsNewModal } from "@/components/WhatsNewModal";
import { BatteryHint } from "@/components/BatteryHint";
import { bumpSession } from "@/lib/localStats";
import { CREATOR_NAME, CREATOR_STUDIO } from "@/lib/donate";
import editorialHorizonWave from "@/assets/images/editorial_horizon_wave_1797103984552.jpg";

interface SettingsPageProps {
  onOpenLanding?: () => void;
}

export function SettingsPage({ onOpenLanding }: SettingsPageProps = {}) {
  return (
    <ScrollProvider>
      <SettingsWorkspace onOpenLanding={onOpenLanding} />
    </ScrollProvider>
  );
}

function SettingsWorkspace({ onOpenLanding }: SettingsPageProps) {
  const { t } = useTranslation();
  const lenis = useLenis();
  const load = useSettingsStore((s) => s.load);
  const setEnabledFromEvent = useSettingsStore((s) => s.setEnabledFromEvent);
  const setAll = useSettingsStore((s) => s.setAll);
  const loading = useSettingsStore((s) => s.loading);
  const error = useSettingsStore((s) => s.error);

  const [tab, setTab] = useState<TabKey>("scroll");
  const [wizardOpen, setWizardOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pixOpen, setPixOpen] = useState(false);
  const [version, setVersion] = useState("");
  const settings = useSettingsStore((s) => s.settings);

  useEffect(() => {
    applyTheme("Light");
    load();
    bumpSession();
    if (typeof tauri.appVersion === "function") {
      void tauri
        .appVersion()
        .then(setVersion)
        .catch(() => {
          // ignore in partial mocks
        });
    }
  }, [load]);

  // Show onboarding wizard on first run, when timestamp is null AND key
  // settings are still at defaults (so migrated users with custom config
  // don't get bothered).
  useEffect(() => {
    if (loading || !settings) return;
    if (settings.onboarding_completed_at != null) return;
    const tweaked =
      settings.step_size_px !== 144 ||
      settings.animation_time_ms !== 220 ||
      settings.max_velocity !== 20 ||
      settings.acceleration_max !== 10;
    if (tweaked) {
      void tauri.skipOnboarding();
      return;
    }
    setWizardOpen(true);
  }, [loading, settings]);

  useEffect(() => {
    const unlistenPromise = listen<boolean>("enabled-changed", (event) => {
      setEnabledFromEvent(Boolean(event.payload));
    });
    return () => {
      unlistenPromise.then((u) => u()).catch(() => {
        // ignore
      });
    };
  }, [setEnabledFromEvent]);

  useEffect(() => {
    const unlistenPromise = listen<AppSettings>("settings-changed", (event) => {
      setAll(event.payload);
    });
    return () => {
      unlistenPromise.then((u) => u()).catch(() => {
        // ignore
      });
    };
  }, [setAll]);

  useEffect(() => {
    const unlistenPromise = listen<string>("navigate-to", (event) => {
      const section = event.payload;
      if (section === "excluded-apps") setTab("apps");
    });
    return () => {
      unlistenPromise.then((u) => u()).catch(() => {
        // ignore
      });
    };
  }, []);

  const handleTabChange = (next: TabKey) => {
    setTab(next);
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else if (typeof window !== "undefined") {
      window.scrollTo({ top: 0 });
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-background text-sm text-muted-foreground">
        {t("common.loading_settings")}
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4 text-center text-sm text-destructive">
        {t("common.load_failed_generic")}
      </div>
    );
  }

  const activeTabIndex = Math.max(
    0,
    TABS.findIndex((item) => item.key === tab),
  );
  const activeTabDef = TABS[activeTabIndex] ?? TABS[0];
  const activeNumber = String(activeTabIndex + 1).padStart(2, "0");

  return (
    <div className="main-root relative flex min-h-[100dvh] w-full flex-col bg-background text-foreground">
      <GrainBackground />
      <ScrollProgress />
      <WindowChrome />

      {/* Desktop & Tablet Architectural Horizontal Top Navigation Bar (md+) */}
      <Sidebar
        active={tab}
        onChange={handleTabChange}
        onOpenPix={() => setPixOpen(true)}
        onOpenLanding={onOpenLanding}
        t={t}
      />

      {/* Mobile Sticky Top Bar (< 768px, 56px height) */}
      <header className="sticky top-0 z-30 w-full bg-[#F4F3F0]/95 shadow-[0_8px_20px_-14px_rgba(11,11,12,0.14)] backdrop-blur-md md:hidden">
        <div className="container-custom flex h-14 items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="flex shrink-0 items-center gap-0.5 text-[#0B0B0C]"
          >
            <span className="h-3 w-1 rounded-full bg-current" />
            <span className="h-3 w-3 rounded-full bg-current" />
          </span>
          <span className="truncate text-sm font-semibold tracking-[-0.03em] text-foreground">
            SmoothScroll
          </span>
          <span aria-hidden="true" className="text-foreground/30">
            /
          </span>
          <span className="truncate text-xs font-medium text-muted-foreground">
            {t(activeTabDef.labelKey)}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {onOpenLanding && (
            <button
              type="button"
              onClick={onOpenLanding}
              aria-label={LANDING_COPY.nav.backToSite}
              title={LANDING_COPY.nav.backToSite}
              className="flex h-11 w-11 items-center justify-center rounded-md bg-white text-foreground transition-colors hover:bg-[#0B0B0C] hover:text-white active:scale-95 focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Globe className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setPixOpen(true)}
            aria-label={t("support.buy_me_a_coffee")}
            title={t("support.buy_me_a_coffee")}
            className="flex h-11 w-11 items-center justify-center rounded-md bg-white text-foreground transition-colors hover:bg-[#0B0B0C] hover:text-white active:scale-95 focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Coffee className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? t("common.close") : t("common.menu")}
            className="flex min-h-[44px] items-center gap-1.5 rounded-md bg-[#0B0B0C] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#222226] active:scale-95 focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span>{t("common.menu")}</span>
            <span
              className="inline-flex transition-transform duration-300"
              style={{ transform: menuOpen ? "rotate(90deg)" : "rotate(0deg)" }}
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </span>
          </button>
        </div>
        </div>
      </header>

      {/* Open Fluid Cinema Editorial Workspace */}
      <main className="main-content container-custom flex-1 py-6 md:py-10 2xl:py-14 3xl:py-20 4xl:py-24">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        >
          {tab === "scroll" && (
            <TabContent
              index={activeNumber}
              title={t("tabs.scroll.title")}
              description={t("tabs.scroll.description")}
            >
              <BatteryHint />
              <EnableHeader />
              <DirectionSection />
              <AppearanceSection />
            </TabContent>
          )}

          {tab === "devices" && (
            <TabContent
              index={activeNumber}
              title={t("tabs.devices.title")}
              description={t("tabs.devices.description")}
            >
              <TouchpadSection />
            </TabContent>
          )}

          {tab === "advanced" && (
            <TabContent
              index={activeNumber}
              title={t("tabs.advanced.title")}
              description={t("tabs.advanced.description")}
            >
              <AdvancedScrollSection />
            </TabContent>
          )}

          {tab === "apps" && (
            <TabContent
              index={activeNumber}
              title={t("tabs.apps.title")}
              description={t("tabs.apps.description")}
            >
              <ProfilesSection />
              <MonitorProfiles />
              <ExcludedAppsSection />
            </TabContent>
          )}

          {tab === "gamemode" && (
            <TabContent
              index={activeNumber}
              title={t("tabs.gamemode.title")}
              description={t("tabs.gamemode.description")}
            >
              <GameModeSection />
            </TabContent>
          )}

          {tab === "behavior" && (
            <TabContent
              index={activeNumber}
              title={t("tabs.behavior.title")}
              description={t("tabs.behavior.description")}
            >
              <BehaviorSection />
            </TabContent>
          )}

          {tab === "about" && (
            <TabContent
              index={activeNumber}
              title={t("tabs.about.title")}
              description={t("tabs.about.description")}
            >
              <AboutSection />
              <SupportSection onOpenPix={() => setPixOpen(true)} />
              <BackupSection />
            </TabContent>
          )}
        </motion.div>
      </main>

      {/* Architectural Editorial Horizon Footer */}
      <footer className="relative mt-10 w-full overflow-hidden bg-[#F4F3F0] 2xl:mt-16">
        <div className="container-custom relative z-10 flex flex-col items-start justify-between gap-2 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center 2xl:py-8">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="flex items-center gap-0.5 text-[#0B0B0C]"
            >
              <span className="h-3 w-1 rounded-full bg-current" />
              <span className="h-3 w-3 rounded-full bg-current" />
            </span>
            <span className="font-semibold tracking-[-0.02em] text-foreground">
              SmoothScroll
            </span>
            {version && (
              <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                v{version}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px]">
            <span className="text-foreground">{CREATOR_NAME}</span>
            <span aria-hidden="true" className="text-foreground/30">
              ·
            </span>
            <span className="tracking-wider text-muted-foreground">
              {CREATOR_STUDIO}
            </span>
          </div>
        </div>

        {/* Finely-Grained Undulating Chromatic Horizon Wave */}
        <div className="relative h-28 w-full sm:h-36 md:h-44 2xl:h-56 3xl:h-64">
          <img
            src={editorialHorizonWave}
            alt=""
            aria-hidden="true"
            className="pointer-events-none h-full w-full object-cover object-bottom select-none"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-14"
            style={{
              background:
                "linear-gradient(180deg, #F4F3F0 0%, rgba(244,243,240,0) 100%)",
            }}
          />
        </div>
      </footer>

      <StaggeredMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        active={tab}
        onChange={handleTabChange}
        onOpenPix={() => setPixOpen(true)}
        t={t}
      />

      <PixSupportModal open={pixOpen} onClose={() => setPixOpen(false)} />
      <BackToTop />

      {wizardOpen && <OnboardingWizard onClose={() => setWizardOpen(false)} />}
      <CheatSheetOverlay />
      <WhatsNewModal />
    </div>
  );
}
