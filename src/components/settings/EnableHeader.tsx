import { memo } from "react";
import { useTranslation } from "react-i18next";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { tauri } from "@/lib/tauri";
import { useSettingsStore, useEnabled } from "@/stores/settingsStore";
import { ScrollPresets } from "./ScrollPresets";

function EnableHeaderInner() {
  const { t } = useTranslation();
  const enabled = useEnabled();
  const setEnabledFromEvent = useSettingsStore((s) => s.setEnabledFromEvent);

  const onToggle = async (next: boolean) => {
    setEnabledFromEvent(next);
    await tauri.setEnabled(next);
  };

  return (
    <div className="relative overflow-hidden rounded-lg border border-foreground/10 bg-white/95 shadow-[0_1px_0_rgba(11,11,12,0.04)]">
      {/* Subtle signature chromatic hairline */}
      <div
        aria-hidden="true"
        className="bg-editorial-gradient h-[2px] w-full opacity-90"
      />
      <div className="flex flex-col gap-4 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <Label
              htmlFor="enabled-toggle"
              className="text-base font-semibold tracking-[-0.02em] text-foreground sm:text-lg"
            >
              {t("app.title")}
            </Label>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {enabled ? t("app.tagline_on") : t("app.tagline_off")}
            </p>
          </div>
          <Switch
            id="enabled-toggle"
            checked={enabled}
            onCheckedChange={onToggle}
            aria-label={t("app.title")}
          />
        </div>
        <div className="border-t border-foreground/10 pt-4">
          <ScrollPresets />
        </div>
      </div>
    </div>
  );
}

export const EnableHeader = memo(EnableHeaderInner);
