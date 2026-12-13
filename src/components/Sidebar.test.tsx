// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { AppSettings } from "@/lib/tauri";
import { useSettingsStore } from "@/stores/settingsStore";

const mocks = vi.hoisted(() => ({
  isTrustedDevice: vi.fn(),
}));

vi.mock("@/lib/tauri", () => ({
  tauri: {
    appVersion: vi.fn().mockResolvedValue("1.36.0"),
    isTrustedDevice: mocks.isTrustedDevice,
    changeLanguage: vi.fn().mockResolvedValue(undefined),
  },
}));

import { Sidebar } from "./Sidebar";

const t = (key: string) => key;

const settings = { theme: "Light", language: "pt-BR" } as AppSettings;

beforeEach(() => {
  mocks.isTrustedDevice.mockReset();
  mocks.isTrustedDevice.mockResolvedValue(false);
  useSettingsStore.setState({ settings, loading: false, error: null });
});

describe("Sidebar light-only navigation & Pix support", () => {
  it("renders the Pix support button and omits any dark/theme radiogroup", async () => {
    render(<Sidebar active="scroll" onChange={vi.fn()} onOpenPix={vi.fn()} t={t} />);
    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByRole("button", { name: "support.buy_me_a_coffee" })).toBeTruthy();
    expect(screen.queryByRole("radiogroup")).toBeNull();
  });

  it("hides the Pix support button on trusted devices", async () => {
    mocks.isTrustedDevice.mockResolvedValue(true);
    render(<Sidebar active="scroll" onChange={vi.fn()} onOpenPix={vi.fn()} t={t} />);
    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.queryByRole("button", { name: "support.buy_me_a_coffee" })).toBeNull();
    expect(screen.queryByRole("radiogroup")).toBeNull();
  });

  it("opens the Pix modal when clicking the support button", async () => {
    const onOpenPix = vi.fn();
    const user = userEvent.setup();
    render(<Sidebar active="scroll" onChange={vi.fn()} onOpenPix={onOpenPix} t={t} />);

    await user.click(screen.getByRole("button", { name: "support.buy_me_a_coffee" }));

    expect(onOpenPix).toHaveBeenCalledTimes(1);
  });
});
