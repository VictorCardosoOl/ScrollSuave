import { useTranslation } from "react-i18next";
import { useSettingsStore } from "@/stores/settingsStore";
import { cn } from "@/lib/utils";
import { PRESETS, ORDER, activePreset } from "@/lib/scrollPresets";

export function ScrollPresets() {
  const { t } = useTranslation();
  const settings = useSettingsStore((s) => s.settings);
  const patch = useSettingsStore((s) => s.patch);
  const saveNow = useSettingsStore((s) => s.saveNow);
  if (!settings) return null;

  const active = activePreset(settings);

  return (
    <div className="flex flex-wrap gap-2">
      {ORDER.map((key) => (
        <button
          key={key}
          type="button"
          onClick={() => {
            patch(PRESETS[key]);
            void saveNow().catch(() => {
              // saveNow already surfaces the failure via toast.
            });
          }}
          className={cn(
            "min-h-[40px] rounded-md border px-3.5 py-2 text-xs font-medium tracking-[-0.01em] transition-all duration-200 active:scale-[0.98] sm:min-h-[34px] sm:py-1.5",
            "outline-none focus-visible:ring-2 focus-visible:ring-ring",
            active === key
              ? "border-[#0B0B0C] bg-[#0B0B0C] text-white"
              : "border-foreground/15 bg-[#F4F3F0]/60 text-foreground/85 hover:border-foreground/45 hover:bg-white hover:text-foreground",
          )}
        >
          {t(`presets.${key}`)}
        </button>
      ))}
    </div>
  );
}
