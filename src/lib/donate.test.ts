import { describe, expect, it } from "vitest";
import {
  CREATOR_EMAIL,
  CREATOR_GITHUB,
  CREATOR_NAME,
  CREATOR_STUDIO,
  PIX_COPY_PASTE_PAYLOAD,
  PIX_KEY,
  PIX_PHONE_KEY,
  PIX_RECIPIENT,
  buildPixPayload,
  crc16Ccitt,
} from "./donate";

describe("donate & creator constants", () => {
  it("exposes Victor Cardoso Pix phone key 11977440146", () => {
    expect(PIX_KEY).toBe("11977440146");
    expect(PIX_PHONE_KEY).toBe("+5511977440146");
    expect(PIX_RECIPIENT).toBe("VICTOR CARDOSO");
  });

  it("exposes creator metadata for Victor Cardoso / BRASIL ARTE", () => {
    expect(CREATOR_NAME).toBe("Victor Cardoso");
    expect(CREATOR_STUDIO).toContain("BRASIL");
    expect(CREATOR_GITHUB).toBe("https://github.com/VictorCardosoOl");
    expect(CREATOR_EMAIL).toBe("victorcardcunha@gmail.com");
  });
});

describe("crc16Ccitt & buildPixPayload", () => {
  it("computes standard CRC16-CCITT (0x1021 / 0xFFFF) for known test vector", () => {
    expect(crc16Ccitt("123456789")).toBe("29B1");
  });

  it("builds a valid EMVCo BR Code containing br.gov.bcb.pix, +5511977440146, and valid 4-hex CRC", () => {
    const payload = buildPixPayload();
    expect(payload).toBe(PIX_COPY_PASTE_PAYLOAD);
    expect(payload.startsWith("000201")).toBe(true);
    expect(payload).toContain("br.gov.bcb.pix");
    expect(payload).toContain("+5511977440146");
    expect(payload).toContain("5303986");
    expect(payload).toContain("5802BR");
    expect(payload).toContain("VICTOR CARDOSO");

    const withoutCrc = payload.slice(0, -4);
    const crc = payload.slice(-4);
    expect(crc).toMatch(/^[0-9A-F]{4}$/);
    expect(crc).toBe(crc16Ccitt(withoutCrc));
  });

  it("normalizes accented merchant names and cities safely", () => {
    const payload = buildPixPayload({
      key: "+5511977440146",
      merchantName: "São João & Co",
      merchantCity: "São Paulo",
    });
    expect(payload).toContain("SAO JOAO");
    expect(payload).toContain("SAO PAULO");
    expect(payload.slice(-4)).toBe(crc16Ccitt(payload.slice(0, -4)));
  });
});
