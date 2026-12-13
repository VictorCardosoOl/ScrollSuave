import { memo, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { tauri, type MonitorInfo, type MonitorProfileEntry } from "@/lib/tauri";
import { IS_LINUX } from "@/lib/platform";
import { useSettingsStore } from "@/stores/settingsStore";

function MonitorProfilesInner() {
  const { t } = useTranslation();
  const settings = useSettingsStore((s) => s.settings);
  const patch = useSettingsStore((s) => s.patch);
  const [monitors, setMonitors] = useState<MonitorInfo[]>([]);

  useEffect(() => {
    tauri.listMonitors().then(setMonitors).catch(() => {
      // ignore
    });
  }, []);

  if (!settings) return null;

  // Only show on Windows (monitors list is empty on other platforms)
  if (IS_LINUX || monitors.length === 0) return null;

  const profiles = settings.profiles;
  const monitorProfiles = settings.monitor_profiles;

  const handleChange = (deviceName: string, friendlyName: string, profileId: string) => {
    const existing = monitorProfiles.findIndex((mp) => mp.device_name === deviceName);
    let updated: MonitorProfileEntry[];
    if (profileId === "__global__") {
      // Remove the entry — use global defaults
      updated = monitorProfiles.filter((mp) => mp.device_name !== deviceName);
    } else {
      const entry: MonitorProfileEntry = {
        device_name: deviceName,
        friendly_name: friendlyName,
        profile_id: profileId,
      };
      if (existing >= 0) {
        updated = monitorProfiles.map((mp) =>
          mp.device_name === deviceName ? entry : mp
        );
      } else {
        updated = [...monitorProfiles, entry];
      }
    }
    patch({ monitor_profiles: updated });
  };

  const currentValue = (deviceName: string): string => {
    const mp = monitorProfiles.find((m) => m.device_name === deviceName);
    if (!mp) return "__global__";
    const exists = profiles.some((p) => p.id === mp.profile_id);
    return exists ? mp.profile_id : "__global__";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("section.monitor_profiles")}</CardTitle>
      </CardHeader>
      <CardContent className="divide-y">
        <p className="text-xs text-muted-foreground pb-3">
          {t("monitor_profiles.description")}
        </p>
        {monitors.map((monitor) => (
          <div
            key={monitor.device_name}
            className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
          >
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">
                {monitor.friendly_name || monitor.device_name}
              </p>
              <p className="text-xs text-muted-foreground">
                {monitor.rect.right - monitor.rect.left}x{monitor.rect.bottom - monitor.rect.top}
              </p>
            </div>
            <Select
              value={currentValue(monitor.device_name)}
              onValueChange={(v) => handleChange(monitor.device_name, monitor.friendly_name, v)}
            >
              <SelectTrigger className="w-full sm:w-52">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__global__">
                  {t("monitor_profiles.global_default")}
                </SelectItem>
                {profiles.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export const MonitorProfiles = memo(MonitorProfilesInner);
