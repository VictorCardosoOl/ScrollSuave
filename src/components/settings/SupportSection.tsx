import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Check, Coffee, Copy, QrCode } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PixSupportModal } from "@/components/settings/PixSupportModal";
import { PIX_KEY, PIX_RECIPIENT, copyToClipboard } from "@/lib/donate";
import auraMeshWash from "@/assets/images/aura_mesh_wash_1797104001700.jpg";

interface SupportSectionProps {
  onOpenPix?: () => void;
}

/**
 * Pix-Only Support Print Card (11977440146):
 * Inspired by archival risograph prints — softly illuminated by our bespoke
 * grainy chromatic aura wash with crisp obsidian typography and instant
 * copy + local QR code controls.
 */
export function SupportSection({ onOpenPix }: SupportSectionProps) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  const [localModalOpen, setLocalModalOpen] = useState(false);

  const handleCopyKey = async () => {
    const ok = await copyToClipboard(PIX_KEY);
    if (ok) {
      setCopied(true);
      toast.success(t("support.pix_copied_key"));
      window.setTimeout(() => setCopied(false), 2400);
    } else {
      toast.error(t("support.copy_failed", { account: PIX_KEY }));
    }
  };

  const handleOpenQr = () => {
    if (onOpenPix) {
      onOpenPix();
    } else {
      setLocalModalOpen(true);
    }
  };

  return (
    <>
      <Card className="relative overflow-hidden border-foreground/15 bg-[#F4F3F0]">
        {/* Finely-grained chromatic aura backdrop */}
        <img
          src={auraMeshWash}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-80 select-none"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(100deg, rgba(255,255,255,0.94) 0%, rgba(255,255,255,0.78) 54%, rgba(255,255,255,0.34) 100%)",
          }}
        />

        <div className="relative z-10">
          <CardHeader className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2.5 text-base sm:text-lg">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#0B0B0C] text-white">
                  <Coffee className="h-4 w-4" />
                </span>
                <span>{t("support.buy_me_a_coffee")}</span>
              </CardTitle>
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground/75">
                  {t("support.pix_label")}
                </span>
                <span aria-hidden="true" className="hidden items-center gap-1 sm:flex">
                  <span className="h-2 w-2 rounded-full bg-[#E85D43]" />
                  <span className="h-2 w-2 rounded-full bg-[#D96B96]" />
                  <span className="h-2 w-2 rounded-full bg-[#8A7AE8]" />
                </span>
              </div>
            </div>
            <CardDescription className="max-w-[60ch] text-sm leading-relaxed text-foreground/75">
              {t("support.description")}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Pix Key Highlight Box */}
            <div className="flex flex-col gap-2 rounded-md border border-foreground/15 bg-white/90 p-4 backdrop-blur-xs sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 space-y-0.5">
                <div className="text-xs font-medium text-muted-foreground">
                  {t("support.pix_key_label")} · {t("support.pix_key_type")}
                </div>
                <div className="font-mono text-lg font-semibold tracking-wider text-foreground tabular-nums select-all sm:text-xl">
                  {PIX_KEY}
                </div>
              </div>
              <div className="font-mono text-xs font-medium text-muted-foreground sm:text-right">
                {PIX_RECIPIENT}
              </div>
            </div>

            {/* Primary Copy & Local QR Code Actions */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <Button
                type="button"
                className="w-full gap-2"
                onClick={() => void handleCopyKey()}
              >
                {copied ? (
                  <Check className="h-4 w-4 shrink-0" />
                ) : (
                  <Copy className="h-4 w-4 shrink-0" />
                )}
                <span className="truncate">
                  {copied ? t("common.copied") : t("support.pix_copy_key")}
                </span>
              </Button>

              <Button
                type="button"
                variant="outline"
                className="w-full gap-2 bg-white/90"
                onClick={handleOpenQr}
              >
                <QrCode className="h-4 w-4 shrink-0" />
                <span className="truncate">{t("support.pix_show_qr")}</span>
              </Button>
            </div>
          </CardContent>
        </div>
      </Card>

      {!onOpenPix && (
        <PixSupportModal
          open={localModalOpen}
          onClose={() => setLocalModalOpen(false)}
        />
      )}
    </>
  );
}
