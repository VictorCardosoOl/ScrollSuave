import type { ReactNode } from "react";
import {
  AppWindow,
  Info,
  Keyboard,
  Settings as SettingsIcon,
  Sliders,
  Wrench,
} from "lucide-react";
import { IS_LINUX } from "@/lib/platform";

export type TabKey =
  | "scroll"
  | "devices"
  | "advanced"
  | "apps"
  | "behavior"
  | "about";

export interface TabDef {
  key: TabKey;
  labelKey: string;
  icon: ReactNode;
}

const ALL_TABS: TabDef[] = [
  { key: "scroll", labelKey: "tabs.scroll.label", icon: <Sliders className="h-4 w-4" /> },
  { key: "devices", labelKey: "tabs.devices.label", icon: <Keyboard className="h-4 w-4" /> },
  { key: "advanced", labelKey: "tabs.advanced.label", icon: <Wrench className="h-4 w-4" /> },
  { key: "apps", labelKey: "tabs.apps.label", icon: <AppWindow className="h-4 w-4" /> },
  { key: "behavior", labelKey: "tabs.behavior.label", icon: <SettingsIcon className="h-4 w-4" /> },
  { key: "about", labelKey: "tabs.about.label", icon: <Info className="h-4 w-4" /> },
];

// Linux: hide apps tab (no foreground app detection)
export const TABS: TabDef[] = IS_LINUX
  ? ALL_TABS.filter((t) => t.key !== "apps")
  : ALL_TABS;
