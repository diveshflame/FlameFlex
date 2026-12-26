import { describe, expect, it } from "vitest";
import { SHOP_CONFIG } from "./shop";

describe("SHOP_CONFIG", () => {
  it("has a non-empty shop name and numeric WhatsApp number", () => {
    expect(SHOP_CONFIG.name).toBe("GlowSign");
    expect(SHOP_CONFIG.whatsappNumber).toMatch(/^\d+$/);
  });
});
