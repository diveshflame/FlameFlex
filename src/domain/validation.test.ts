import { describe, expect, it } from "vitest";
import type { Order } from "./types";
import {
  buildWhatsAppUrl,
  isValidDimensionFt,
  isValidIndianMobile,
} from "./validation";

describe("validation and WhatsApp URL", () => {
  it("validates 10-digit Indian mobile numbers", () => {
    expect(isValidIndianMobile("9876543210")).toBe(true);
    expect(isValidIndianMobile(" 9876543210 ")).toBe(true);
    expect(isValidIndianMobile("987654321")).toBe(false);
    expect(isValidIndianMobile("98765432101")).toBe(false);
    expect(isValidIndianMobile("98765abcde")).toBe(false);
  });

  it("validates positive dimensions up to 100 ft", () => {
    expect(isValidDimensionFt(6)).toBe(true);
    expect(isValidDimensionFt(0.5)).toBe(true);
    expect(isValidDimensionFt(0)).toBe(false);
    expect(isValidDimensionFt(-4)).toBe(false);
    expect(isValidDimensionFt(120)).toBe(false);
  });

  it("builds a wa.me link with request details", () => {
    const order: Order = {
      id: "GS-1005",
      customer: { name: "Meena", mobile: "9876543210" },
      items: [
        {
          id: "item-1",
          materialId: "biodegradable-flex",
          materialName: "Biodegradable Flex",
          widthFt: 6,
          heightFt: 3,
          wording: "Organic Store",
          colour: "#15803d",
          ratePaiseSnapshot: 3000,
          attachmentName: "logo.pdf",
        },
      ],
      stage: "New",
      payments: [],
      neededBy: "2026-12-29",
      createdAt: "2026-12-26T10:00:00.000Z",
      designAndFinishingPaiseSnapshot: 15000,
      stockDeducted: false,
    };

    const url = buildWhatsAppUrl("91123456789", order, "GlowSign");
    expect(url.startsWith("https://wa.me/91123456789?text=")).toBe(true);
    const decoded = decodeURIComponent(url.split("?text=")[1] ?? "");
    expect(decoded).toContain("GlowSign");
    expect(decoded).toContain("GS-1005");
    expect(decoded).toContain("Biodegradable Flex (6 x 3 ft)");
    expect(decoded).toContain("logo.pdf");
    expect(decoded).toContain("₹690");
  });
});
