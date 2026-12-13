import { memo, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { listen } from "@tauri-apps/api/event";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { tauri } from "@/lib/tauri";
import type { RespectReduceMotion } from "@/lib/tauri";
import { IS_LINUX } from "@/lib/platform";
import { useSettingsStore, useBehaviorFields } from "@/stores/settingsStore";
import { HotkeyRecorderInput } from "@/components/HotkeyRecorderInput";
import { SettingRow } from "./SettingRow";
import { toast } from "@/components/ui/toast";

function BehaviorSectionInner() {
  const { t } = useTranslation();
  const fields = useBehaviorFields();
  const patch = useSettingsStore((s) => s.patch);
  const [osReduceMotion, setOsReduceMotion] = useState<boolean>(false);

  useEffect(() => {
    void tauri.getReduceMotionStatus().then(setOsReduceMotion).catch(() => {
      // ignore
    });
    const un = listen<boolean>("reduce-motion-changed", (e) => {
      setOsReduceMotion(Boolean(e.payload));
    });
    return () => {
      un.then((u) => u()).catch(() => {
        // ignore
      });
    };
  }, []);

  if (!fields) return null;

  const onAutostart = async (next: boolean) => {
    try {
      await tauri.setAutostart(next);
      patch({ start_with_os: next });
    } catch {
      toast.error(t("errors.autostart_failed"));
    }
  };

  const onHotkeyEnabledChange = async (next: boolean) => {
    patch({ enable_global_hotkey: next });
    try {
      await tauri.setHotkeyEnabled(next);
    } catch {
      toast.error(t("errors.hotkey_toggle_failed"));
      patch({ enable_global_hotkey: !next });
    }
  };

  const onHotkeyCommit = async (accel: string) => {
    const previous = fields.hotkey_accelerator;
    patch({ hotkey_accelerator: accel });
    try {
      await tauri.setHotkeyAccelerator(accel);
      toast.success(t("settings.hotkey_accelerator.saved"));
    } catch {
      toast.error(t("errors.hotkey_save_failed"));
      patch({ hotkey_accelerator: previous });
    }
  };

  const onAutoDisableWindowsApps = (next: boolean) => {
    patch({ auto_disable_windows_apps: next });
  };

  const onForceEnableAllApps = (next: boolean) => {
    patch({ force_enable_all_apps: next });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("section.behavior")}</CardTitle>
      </CardHeader>
      <CardContent className="divide-y">
        {/* Hide on Linux — no Windows apps to auto-disable */}
        {!IS_LINUX && (
          <>
            <SettingRow
              htmlFor="force-enable-all-apps"
              title={t("settings.force_enable_all.title")}
              description={t("settings.force_enable_all.desc")}
            >
              <Switch
                id="force-enable-all-apps"
                checked={fields.force_enable_all_apps}
                onCheckedChange={onForceEnableAllApps}
              />
            </SettingRow>
            <SettingRow
              htmlFor="auto-disable-windows-apps"
              title={t("settings.auto_disable_windows_apps.title")}
              description={t("settings.auto_disable_windows_apps.desc")}
            >
              <Switch
                id="auto-disable-windows-apps"
                checked={fields.auto_disable_windows_apps}
                onCheckedChange={onAutoDisableWindowsApps}
              />
            </SettingRow>
          </>
        )}

        {/* Global hotkey — hidden on Linux (X11 hotkey support unreliable) */}
        {!IS_LINUX && (
          <>
            <SettingRow
              htmlFor="hotkey-toggle"
              title={t("settings.global_hotkey.title")}
              description={t("settings.global_hotkey.desc")}
            >
              <Switch
                id="hotkey-toggle"
                checked={fields.enable_global_hotkey}
                onCheckedChange={onHotkeyEnabledChange}
              />
            </SettingRow>

            <SettingRow
              htmlFor="hotkey-accel"
              title={t("settings.hotkey_accelerator.title")}
              description={t("settings.hotkey_accelerator.desc")}
            >
              <div className="flex w-full flex-col items-stretch gap-1 sm:w-auto sm:items-end">
                <HotkeyRecorderInput
                  value={fields.hotkey_accelerator}
                  onCommit={onHotkeyCommit}
                  disabled={!fields.enable_global_hotkey}
                />
              </div>
            </SettingRow>
          </>
        )}

        <SettingRow
          htmlFor="autostart"
          title={t("settings.start_with_os.title")}
          description={t("settings.start_with_os.desc")}
        >
          <Switch
            id="autostart"
            checked={fields.start_with_os}
            onCheckedChange={onAutostart}
          />
        </SettingRow>

        <SettingRow
          htmlFor="start-minimized"
          title={t("settings.start_minimized.title")}
          description={t("settings.start_minimized.desc")}
        >
          <Switch
            id="start-minimized"
            checked={fields.start_minimized}
            onCheckedChange={(v) => patch({ start_minimized: v })}
          />
        </SettingRow>

        <SettingRow
          htmlFor="reduce-motion"
          title={t("settings.reduce_motion.title")}
          description={t("settings.reduce_motion.desc")}
        >
          <Select
            value={fields.respect_reduce_motion ?? "Auto"}
            onValueChange={(v) =>
              patch({ respect_reduce_motion: v as RespectReduceMotion })
            }
          >
            <SelectTrigger id="reduce-motion" className="w-full sm:w-52">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Auto">
                {t("settings.reduce_motion.auto")}
              </SelectItem>
              <SelectItem value="Always">
                {t("settings.reduce_motion.always")}
              </SelectItem>
              <SelectItem value="Never">
                {t("settings.reduce_motion.never")}
              </SelectItem>
            </SelectContent>
          </Select>
        </SettingRow>
        <div className="text-xs text-muted-foreground py-2">
          {osReduceMotion
            ? t("settings.reduce_motion.status_on")
            : t("settings.reduce_motion.status_off")}
        </div>
      </CardContent>
    </Card>
  );
}

export const BehaviorSection = memo(BehaviorSectionInner);
