import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import QRCode from "qrcode";
import { Check, Copy, QrCode } from "lucide-react";
import { toast } from "sonner";
import { ContentModal } from "@/components/ui/ContentModal";
import { Button } from "@/components/ui/button";
import {
  PIX_COPY_PASTE_PAYLOAD,
  PIX_KEY,
  PIX_RECIPIENT,
  copyToClipboard,
} from "@/lib/donate";

interface PixSupportModalProps {
  open: boolean;
  onClose: () => void;
}

export function PixSupportModal({ open, onClose }: PixSupportModalProps) {
  const { t } = useTranslation();
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [qrError, setQrError] = useState(false);
  const [copiedMode, setCopiedMode] = useState<"key" | "code" | null>(null);

  useEffect(() => {
    if (!open || qrDataUrl) return;
    let cancelled = false;
    void QRCode.toDataURL(PIX_COPY_PASTE_PAYLOAD, {
      width: 280,
      margin: 2,
      errorCorrectionLevel: "M",
      color: {
        dark: "#0B0B0C",
        light: "#FFFFFF",
      },
    })
      .then((url) => {
        if (!cancelled) {
          setQrDataUrl(url);
          setQrError(false);
        }
      })
      .catch(() => {
        if (!cancelled) setQrError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [open, qrDataUrl]);

  const handleCopy = async (mode: "key" | "code") => {
    const text = mode === "key" ? PIX_KEY : PIX_COPY_PASTE_PAYLOAD;
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedMode(mode);
      toast.success(
        mode === "key" ? t("support.pix_copied_key") : t("support.pix_copied_code"),
      );
      window.setTimeout(() => {
        setCopiedMode((curr) => (curr === mode ? null : curr));
      }, 2400);
    } else {
      toast.error(t("support.copy_failed", { account: PIX_KEY }));
    }
  };

  return (
    <ContentModal
      open={open}
      onClose={onClose}
      title={t("support.pix_modal_title")}
      description={t("support.pix_modal_desc")}
      closeLabel={t("common.close")}
      maxWidthClass="max-w-md"
    >
      <div className="flex flex-col items-center gap-5">
        {/* Local Offline QR Code Print Frame */}
        <div className="flex flex-col items-center rounded-lg border border-foreground/15 bg-[#F4F3F0]/75 p-4">
          {qrError ? (
            <div className="flex h-[220px] w-[220px] flex-col items-center justify-center rounded-md bg-muted text-muted-foreground">
              <QrCode className="mb-2 h-10 w-10" />
              <span className="px-3 text-center text-xs">{t("support.qr_load_failed")}</span>
            </div>
          ) : qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={t("support.pix_qr_alt")}
              width={220}
              height={220}
              className="h-[220px] w-[220px] rounded-md border border-foreground/10 bg-white p-1.5"
            />
          ) : (
            <div
              aria-hidden="true"
              className="h-[220px] w-[220px] animate-pulse rounded-md bg-muted"
            />
          )}
          <div className="mt-3 text-center">
            <p className="font-mono text-xs font-semibold tracking-wide text-foreground">
              {PIX_RECIPIENT}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {t("support.pix_key_type")}
            </p>
          </div>
        </div>

        {/* Key readout */}
        <div className="w-full rounded-md border border-foreground/15 bg-[#F4F3F0]/70 px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              {t("support.pix_key_label")}
            </span>
            <span className="font-mono text-sm font-semibold tracking-wider text-foreground tabular-nums select-all">
              {PIX_KEY}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
          <Button
            type="button"
            className="w-full gap-2"
            onClick={() => void handleCopy("key")}
          >
            {copiedMode === "key" ? (
              <Check className="h-4 w-4 shrink-0" />
            ) : (
              <Copy className="h-4 w-4 shrink-0" />
            )}
            <span className="truncate">
              {copiedMode === "key" ? t("common.copied") : t("support.pix_copy_key")}
            </span>
          </Button>

          <Button
            type="button"
            variant="outline"
            className="w-full gap-2"
            onClick={() => void handleCopy("code")}
          >
            {copiedMode === "code" ? (
              <Check className="h-4 w-4 shrink-0 text-[#E85D43]" />
            ) : (
              <QrCode className="h-4 w-4 shrink-0" />
            )}
            <span className="truncate">
              {copiedMode === "code" ? t("common.copied") : t("support.pix_copy_code")}
            </span>
          </Button>
        </div>
      </div>
    </ContentModal>
  );
}
