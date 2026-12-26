import { describe, expect, it } from "vitest";
import {
  calculateAreaSqFt,
  calculateEstimatePaise,
  calculateItemCostPaise,
  calculateOrderTotalPaise,
} from "./pricing";
import type { Order } from "./types";

describe("pricing", () => {
  it("calculates area in sq ft and rounds to 2 decimals", () => {
    expect(calculateAreaSqFt(6, 3)).toBe(18);
    expect(calculateAreaSqFt(4.5, 2.5)).toBe(11.25);
    expect(calculateAreaSqFt(0, 3)).toBe(0);
    expect(calculateAreaSqFt(-2, 3)).toBe(0);
  });

  it("calculates item cost and estimate in integer paise", () => {
    // 6 x 3 ft = 18 sq ft @ ₹18 (1800 paise) = ₹324 (32400 paise) + ₹150 (15000 paise) = ₹474 (47400 paise)
    expect(calculateItemCostPaise(6, 3, 1800)).toBe(32400);

    const estimate = calculateEstimatePaise(6, 3, 1800, 15000);
    expect(estimate).toEqual({
      areaSqFt: 18,
      materialCostPaise: 32400,
      extraChargesPaise: 15000,
      totalPaise: 47400,
    });
  });

  it("keeps the rates an order was made with via snapshots", () => {
    const order: Order = {
      id: "GS-1001",
      customer: { name: "Ravi Kumar", mobile: "9876543210" },
      items: [
        {
          id: "item-1",
          materialId: "standard-flex",
          materialName: "Standard Flex",
          widthFt: 10,
          heightFt: 4,
          wording: "Grand Opening",
          colour: "#ea580c",
          ratePaiseSnapshot: 1800,
        },
      ],
      stage: "Quoted",
      payments: [],
      neededBy: "2026-12-30",
      createdAt: "2026-12-26T09:00:00.000Z",
      designAndFinishingPaiseSnapshot: 15000,
      stockDeducted: false,
    };

    // 40 sq ft * 1800 + 15000 = 87000 paise (₹870)
    expect(calculateOrderTotalPaise(order)).toBe(87000);
  });
});
