import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { open } from "@tauri-apps/plugin-shell";
import {
  Check,
  Code2,
  Copy,
  ExternalLink,
  FolderOpen,
  Mail,
  RefreshCw,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BetaBadge } from "@/components/BetaBadge";
import { tauri } from "@/lib/tauri";
import { useSettingsStore } from "@/stores/settingsStore";
import {
  CREATOR_EMAIL,
  CREATOR_GITHUB,
  CREATOR_HANDLE,
  CREATOR_INITIALS,
  CREATOR_NAME,
  CREATOR_REPO,
  CREATOR_STUDIO,
  copyToClipboard,
} from "@/lib/donate";
import {
  checkForUpdate,
  downloadAndInstall,
  restartApp,
  type UpdateCheckResult,
  type InstallProgress,
} from "@/lib/updater";

type UiState =
  | { kind: "idle" }
  | { kind: "checking" }
  | { kind: "up-to-date" }
  | { kind: "available"; result: Extract<UpdateCheckResult, { state: "available" }> }
  | { kind: "downloading"; progress: InstallProgress }
  | { kind: "ready-to-restart" }
  | { kind: "error"; messageKey: "about.update_check_failed" | "about.update_install_failed" };

export function AboutSection() {
  const { t } = useTranslation();
  const reload = useSettingsStore((s) => s.load);
  const [version, setVersion] = useState<string>("");
  const [emailCopied, setEmailCopied] = useState(false);
  const [ui, setUi] = useState<UiState>({ kind: "idle" });

  useEffect(() => {
    void tauri.appVersion().then(setVersion);
  }, []);

  const handleOpenExternal = (url: string) => {
    void open(url).catch(() => {
      if (typeof window !== "undefined") {
        window.location.href = url;
      }
    });
  };

  const handleCopyEmail = async () => {
    const ok = await copyToClipboard(CREATOR_EMAIL);
    if (ok) {
      setEmailCopied(true);
      toast.success(t("about.creator_email_copied"));
      window.setTimeout(() => setEmailCopied(false), 2400);
    }
  };

  const onCheck = async () => {
    setUi({ kind: "checking" });
    const result = await checkForUpdate();
    if (result.state === "up-to-date") {
      setUi({ kind: "up-to-date" });
    } else if (result.state === "available") {
      setUi({ kind: "available", result });
    } else {
      console.error("update check failed", result.message);
      setUi({ kind: "error", messageKey: "about.update_check_failed" });
    }
  };

  const onInstall = async () => {
    if (ui.kind !== "available") return;
    setUi({ kind: "downloading", progress: { downloaded: 0, total: null, done: false } });
    try {
      await downloadAndInstall(ui.result.update, (progress) => {
        setUi({ kind: "downloading", progress });
      });
      setUi({ kind: "ready-to-restart" });
    } catch (e) {
      console.error("update install failed", e);
      setUi({ kind: "error", messageKey: "about.update_install_failed" });
    }
  };

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* Editorial Creator Dossier — Victor Cardoso / BRASIL ARTE */}
      <Card className="overflow-hidden">
        <div aria-hidden="true" className="bg-editorial-gradient h-[2px] w-full" />
        <CardHeader className="space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3.5">
              <div
                aria-hidden="true"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#0B0B0C] font-mono text-sm font-semibold tracking-wider text-white"
              >
                {CREATOR_INITIALS}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <CardTitle className="text-base sm:text-lg">
                    {CREATOR_NAME}
                  </CardTitle>
                  <span aria-hidden="true" className="text-foreground/30">
                    /
                  </span>
                  <span className="font-mono text-xs font-semibold tracking-[0.12em] text-[#E85D43]">
                    {CREATOR_STUDIO}
                  </span>
                </div>
                <CardDescription className="mt-0.5 text-xs sm:text-sm">
                  {t("about.creator_role")}
                </CardDescription>
              </div>
            </div>
          </div>
          <p className="max-w-[65ch] text-sm leading-relaxed text-muted-foreground">
            {t("about.creator_bio")}
          </p>
        </CardHeader>

        <CardContent className="space-y-3 pt-0">
          {/* Contact & Links Grid */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <a
              href={CREATOR_GITHUB}
              onClick={(e) => {
                e.preventDefault();
                handleOpenExternal(CREATOR_GITHUB);
              }}
              className="group flex min-h-[52px] items-center justify-between gap-3 rounded-md border border-foreground/15 bg-[#F4F3F0]/65 px-3.5 py-2.5 text-sm transition-colors hover:border-foreground/45 hover:bg-white focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <Code2 className="h-4 w-4 shrink-0 text-foreground" />
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-muted-foreground">
                    {t("about.creator_github")}
                  </div>
                  <div className="truncate font-medium text-foreground">
                    {CREATOR_HANDLE}
                  </div>
                </div>
              </div>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
            </a>

            <a
              href={CREATOR_REPO}
              onClick={(e) => {
                e.preventDefault();
                handleOpenExternal(CREATOR_REPO);
              }}
              className="group flex min-h-[52px] items-center justify-between gap-3 rounded-md border border-foreground/15 bg-[#F4F3F0]/65 px-3.5 py-2.5 text-sm transition-colors hover:border-foreground/45 hover:bg-white focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <Sparkles className="h-4 w-4 shrink-0 text-foreground" />
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-muted-foreground">
                    {t("about.homepage")}
                  </div>
                  <div className="truncate font-medium text-foreground">
                    github.com/…
                  </div>
                </div>
              </div>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
            </a>
          </div>

          {/* Direct Contact Email Row */}
          <div className="flex flex-col gap-2.5 rounded-md border border-foreground/15 bg-[#F4F3F0]/65 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-foreground" />
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-muted-foreground">
                  {t("about.creator_email")}
                </div>
                <a
                  href={`mailto:${CREATOR_EMAIL}`}
                  className="block truncate font-mono text-xs font-medium text-foreground underline-offset-4 hover:underline sm:text-sm"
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
                <Check className="h-3.5 w-3.5 shrink-0 text-[#E85D43]" />
              ) : (
                <Copy className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>
                {emailCopied ? t("common.copied") : t("about.creator_copy_email")}
              </span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Application Details, Updates & Maintenance */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base sm:text-lg">{t("section.about")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div className="divide-y divide-foreground/10">
            <div className="about-version-row flex items-center justify-between gap-4 py-2.5 first:pt-0">
              <span className="text-muted-foreground">{t("about.version")}</span>
              <span className="flex items-center gap-2 font-mono font-medium tabular-nums">
                {version ? `v${version}` : "—"}
                <BetaBadge />
              </span>
            </div>

            <div className="about-author-row flex items-center justify-between gap-4 py-2.5">
              <span className="text-muted-foreground">{t("about.author")}</span>
              <a
                href={CREATOR_GITHUB}
                onClick={(e) => {
                  e.preventDefault();
                  handleOpenExternal(CREATOR_GITHUB);
                }}
                className="cursor-pointer font-medium text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
              >
                Victor Cardoso
              </a>
            </div>

            <div className="about-homepage-row flex items-center justify-between gap-4 py-2.5">
              <span className="text-muted-foreground">{t("about.homepage")}</span>
              <a
                href={t("about.homepage_url")}
                onClick={(e) => {
                  e.preventDefault();
                  handleOpenExternal(t("about.homepage_url"));
                }}
                className="cursor-pointer font-medium text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
              >
                github.com/…
              </a>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-foreground/10 pt-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-muted-foreground">{t("about.updates")}</span>
              <Button
                variant="outline"
                size="sm"
                className="w-full gap-2 sm:w-auto"
                onClick={onCheck}
                disabled={ui.kind === "checking" || ui.kind === "downloading"}
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${ui.kind === "checking" ? "animate-spin" : ""}`}
                />
                <span>
                  {ui.kind === "checking" ? t("about.checking") : t("about.check_now")}
                </span>
              </Button>
            </div>

            {ui.kind === "up-to-date" && (
              <p className="text-xs text-muted-foreground">{t("about.up_to_date")}</p>
            )}
            {ui.kind === "available" && (
              <div className="flex flex-col gap-2 rounded-md border border-foreground/15 bg-[#F4F3F0]/70 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-xs font-medium">
                  {t("about.update_available", { version: ui.result.newVersion })}
                </span>
                <Button size="sm" onClick={onInstall} className="w-full sm:w-auto">
                  {t("about.install_now")}
                </Button>
              </div>
            )}
            {ui.kind === "downloading" && (
              <div className="space-y-1.5">
                <p className="text-xs text-muted-foreground">
                  {t("about.downloading", {
                    pct:
                      ui.progress.total && ui.progress.total > 0
                        ? Math.round((ui.progress.downloaded / ui.progress.total) * 100)
                        : 0,
                  })}
                </p>
                <div className="h-1.5 overflow-hidden rounded-full bg-foreground/10">
                  <div
                    className="bg-editorial-gradient h-full transition-all"
                    style={{
                      width:
                        ui.progress.total && ui.progress.total > 0
                          ? `${(ui.progress.downloaded / ui.progress.total) * 100}%`
                          : "0%",
                    }}
                  />
                </div>
              </div>
            )}
            {ui.kind === "ready-to-restart" && (
              <div className="flex flex-col gap-2 rounded-md border border-foreground/15 bg-[#F4F3F0]/70 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-xs font-medium">{t("about.ready_to_restart")}</span>
                <Button size="sm" onClick={() => restartApp()} className="w-full sm:w-auto">
                  {t("about.restart_now")}
                </Button>
              </div>
            )}
            {ui.kind === "error" && (
              <p className="text-xs text-destructive">{t(ui.messageKey)}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2 border-t border-foreground/10 pt-4 sm:flex sm:flex-wrap">
            <Button
              variant="outline"
              size="sm"
              className="w-full gap-2 sm:w-auto"
              onClick={() => window.dispatchEvent(new CustomEvent("whatsnew:open"))}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t("about.show_release_notes")}</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="w-full gap-2 sm:w-auto"
              onClick={() => tauri.openLogDir()}
            >
              <FolderOpen className="h-3.5 w-3.5" />
              <span>{t("about.open_logs")}</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="w-full gap-2 sm:w-auto"
              onClick={async () => {
                await tauri.resetOnboarding();
                await reload();
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t("about.rerun_setup")}</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
