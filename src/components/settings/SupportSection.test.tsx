// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const mocks = vi.hoisted(() => ({
  toDataURL: vi.fn(),
  copyToClipboard: vi.fn(),
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
}));

vi.mock("qrcode", () => ({
  default: {
    toDataURL: mocks.toDataURL,
  },
}));

vi.mock("sonner", () => ({
  toast: {
    success: mocks.toastSuccess,
    error: mocks.toastError,
  },
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) =>
      ({
        "support.buy_me_a_coffee": "Pagar um café",
        "support.pix_copy_key": "Copiar chave Pix",
        "support.pix_show_qr": "Ver QR Code Pix",
        "support.pix_modal_title": "Apoie via Pix",
        "support.pix_qr_alt": "QR Code Pix",
        "common.copied": "Copiado",
        "common.close": "Fechar",
      })[key] ?? key,
  }),
}));

vi.mock("@/lib/donate", async () => {
  const actual = await vi.importActual<typeof import("@/lib/donate")>("@/lib/donate");
  return {
    ...actual,
    copyToClipboard: mocks.copyToClipboard,
  };
});

import { PIX_KEY } from "@/lib/donate";
import { SupportSection } from "./SupportSection";

beforeEach(() => {
  mocks.toDataURL.mockReset();
  mocks.toDataURL.mockResolvedValue("data:image/png;base64,iVBORw0KGgo=");
  mocks.copyToClipboard.mockReset();
  mocks.copyToClipboard.mockResolvedValue(true);
  mocks.toastSuccess.mockReset();
  mocks.toastError.mockReset();
});

describe("SupportSection Pix support", () => {
  it("displays Pix key 11977440146 with copy and QR code actions only", () => {
    render(<SupportSection />);

    expect(screen.getByText(PIX_KEY)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Copiar chave Pix" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Ver QR Code Pix" })).toBeTruthy();
    expect(screen.queryByText(/Viet/i)).toBeNull();
  });

  it("copies the Pix key 11977440146 when clicking Copy Pix Key", async () => {
    const user = userEvent.setup();
    render(<SupportSection />);

    await user.click(screen.getByRole("button", { name: "Copiar chave Pix" }));

    expect(mocks.copyToClipboard).toHaveBeenCalledWith(PIX_KEY);
    expect(mocks.toastSuccess).toHaveBeenCalled();
  });

  it("opens the local Pix QR Code modal when no external handler is provided", async () => {
    const user = userEvent.setup();
    render(<SupportSection />);

    await user.click(screen.getByRole("button", { name: "Ver QR Code Pix" }));

    const qr = await screen.findByRole("img", { name: "QR Code Pix" });
    expect(qr.getAttribute("src")).toContain("data:image/png;base64");
    expect(mocks.toDataURL).toHaveBeenCalled();
  });

  it("delegates to onOpenPix when provided", async () => {
    const onOpenPix = vi.fn();
    const user = userEvent.setup();
    render(<SupportSection onOpenPix={onOpenPix} />);

    await user.click(screen.getByRole("button", { name: "Ver QR Code Pix" }));

    expect(onOpenPix).toHaveBeenCalledTimes(1);
  });
});
