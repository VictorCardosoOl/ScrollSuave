export const PIX_KEY = "11977440146";
export const PIX_PHONE_KEY = "+5511977440146";
export const PIX_RECIPIENT = "VICTOR CARDOSO";
export const PIX_CITY = "SAO PAULO";
export const PIX_TXID = "***";

export const CREATOR_NAME = "Victor Cardoso";
export const CREATOR_INITIALS = "VC";
export const CREATOR_HANDLE = "@VictorCardosoOl";
export const CREATOR_STUDIO = "BRASIL █ ARTE";
export const CREATOR_GITHUB = "https://github.com/VictorCardosoOl";
export const CREATOR_REPO = "https://github.com/VictorCardosoOl/ScrollSuave";
export const CREATOR_EMAIL = "victorcardcunha@gmail.com";

export interface PixPayloadParams {
  key?: string;
  merchantName?: string;
  merchantCity?: string;
  txid?: string;
}

function formatTlv(id: string, value: string): string {
  const length = value.length.toString().padStart(2, "0");
  return `${id}${length}${value}`;
}

/**
 * Strips accents and normalizes merchant fields for EMVCo BR Code compatibility.
 */
function normalizeEmvText(input: string, maxLength: number): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z0-9 .\-/]/g, "")
    .trim()
    .toUpperCase()
    .slice(0, maxLength);
}

/**
 * Computes CRC16-CCITT (polynomial 0x1021, initial value 0xFFFF) as required
 * by the Brazilian Central Bank EMVCo Pix BR Code specification.
 */
export function crc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

/**
 * Generates a static Pix EMVCo BR Code ("Pix Copia e Cola") payload suitable
 * for local QR code rendering and direct copy-paste in Brazilian banking apps.
 */
export function buildPixPayload({
  key = PIX_PHONE_KEY,
  merchantName = PIX_RECIPIENT,
  merchantCity = PIX_CITY,
  txid = PIX_TXID,
}: PixPayloadParams = {}): string {
  const cleanName = normalizeEmvText(merchantName, 25) || "VICTOR CARDOSO";
  const cleanCity = normalizeEmvText(merchantCity, 15) || "SAO PAULO";
  const cleanTxid = txid.trim().slice(0, 25) || "***";

  const merchantAccountInfo =
    formatTlv("00", "br.gov.bcb.pix") + formatTlv("01", key.trim());

  const additionalData = formatTlv("05", cleanTxid);

  const body =
    formatTlv("00", "01") +
    formatTlv("26", merchantAccountInfo) +
    formatTlv("52", "0000") +
    formatTlv("53", "986") +
    formatTlv("58", "BR") +
    formatTlv("59", cleanName) +
    formatTlv("60", cleanCity) +
    formatTlv("62", additionalData) +
    "6304";

  return body + crc16Ccitt(body);
}

export const PIX_COPY_PASTE_PAYLOAD = buildPixPayload();

/**
 * Copies text to clipboard using the modern Clipboard API with a resilient
 * textarea fallback for iframe and older WebView environments.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below when Clipboard API is blocked by iframe permissions
    }
  }

  if (typeof document === "undefined") return false;
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    textarea.style.pointerEvents = "none";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
