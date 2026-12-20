import { describe, expect, it } from "vitest";
import jsQR from "jsqr";
import QRCode from "qrcode";

import { CONTACT_TELEGRAM_HANDLE, CONTACT_TELEGRAM_LABEL, CONTACT_TELEGRAM_URL } from "../contact";

describe("contact", () => {
  it("is one Telegram handle written three ways", () => {
    expect(CONTACT_TELEGRAM_LABEL).toBe(`@${CONTACT_TELEGRAM_HANDLE}`);
    expect(CONTACT_TELEGRAM_URL).toBe(`https://t.me/${CONTACT_TELEGRAM_HANDLE}`);
    expect(CONTACT_TELEGRAM_URL).toMatch(/^https:\/\/t\.me\/[A-Za-z0-9_]{5,32}$/);
  });

  it("makes a QR code that a reader decodes back to the Telegram link", () => {
    const { modules } = QRCode.create(CONTACT_TELEGRAM_URL, { errorCorrectionLevel: "M" });
    const scale = 8;
    const quiet = 4;
    const size = (modules.size + quiet * 2) * scale;
    const pixels = new Uint8ClampedArray(size * size * 4).fill(255);
    for (let y = 0; y < modules.size; y++) {
      for (let x = 0; x < modules.size; x++) {
        if (!modules.get(y, x)) continue;
        for (let dy = 0; dy < scale; dy++) {
          for (let dx = 0; dx < scale; dx++) {
            const at = (((y + quiet) * scale + dy) * size + (x + quiet) * scale + dx) * 4;
            pixels[at] = pixels[at + 1] = pixels[at + 2] = 0;
          }
        }
      }
    }
    expect(jsQR(pixels, size, size)?.data).toBe(CONTACT_TELEGRAM_URL);
  });
});
