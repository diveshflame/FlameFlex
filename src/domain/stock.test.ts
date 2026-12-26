import { describe, expect, it } from "vitest";
import { applyStageChange, isLowStock } from "./stock";
import type { Material, Order } from "./types";

const sampleMaterials: Material[] = [
  {
    id: "standard-flex",
    name: "Standard Flex",
    description: "Outdoor banner",
    ratePaise: 1800,
    stockSqFt: 100,
    reorderAt: 50,
  },
  {
    id: "vinyl",
    name: "Vinyl",
    description: "Adhesive sticker",
    ratePaise: 3500,
    stockSqFt: 20,
    reorderAt: 25,
  },
];

const sampleOrder: Order = {
  id: "GS-1001",
  customer: { name: "Asha", mobile: "9876501234" },
  items: [
    {
      id: "item-1",
      materialId: "standard-flex",
      materialName: "Standard Flex",
      widthFt: 8,
      heightFt: 4,
      wording: "Fresh Fruits",
      colour: "#16a34a",
      ratePaiseSnapshot: 1800,
    },
  ],
  stage: "Proof approved",
  payments: [],
  neededBy: "2026-12-28",
  createdAt: "2026-12-26T08:00:00.000Z",
  designAndFinishingPaiseSnapshot: 15000,
  stockDeducted: false,
};

describe("stock", () => {
  it("detects low stock at or below reorder threshold", () => {
    expect(isLowStock(sampleMaterials[0]!)).toBe(false);
    expect(isLowStock(sampleMaterials[1]!)).toBe(true);
    expect(
      isLowStock({ ...sampleMaterials[0]!, stockSqFt: 50, reorderAt: 50 }),
    ).toBe(true);
  });

  it("deducts material area once when marked Printed", () => {
    // 8 x 4 = 32 sq ft deducted from 100 -> 68 sq ft
    const first = applyStageChange(sampleOrder, "Printed", sampleMaterials);
    expect(first.didDeductStock).toBe(true);
    expect(first.order.stage).toBe("Printed");
    expect(first.order.stockDeducted).toBe(true);
    expect(first.materials[0]!.stockSqFt).toBe(68);
    expect(first.materials[1]!.stockSqFt).toBe(20);

    // Moving to Delivered does not deduct again
    const delivered = applyStageChange(first.order, "Delivered", first.materials);
    expect(delivered.didDeductStock).toBe(false);
    expect(delivered.materials[0]!.stockSqFt).toBe(68);

    // Moving back to Printed does not deduct again
    const rePrinted = applyStageChange(
      delivered.order,
      "Printed",
      delivered.materials,
    );
    expect(rePrinted.didDeductStock).toBe(false);
    expect(rePrinted.materials[0]!.stockSqFt).toBe(68);
  });

  it("does not deduct stock for stages before Printed", () => {
    const quoted = applyStageChange(sampleOrder, "Quoted", sampleMaterials);
    expect(quoted.didDeductStock).toBe(false);
    expect(quoted.order.stockDeducted).toBe(false);
    expect(quoted.materials[0]!.stockSqFt).toBe(100);
  });

  it("clamps stock at zero instead of going negative", () => {
    const lowMaterials: Material[] = [
      { ...sampleMaterials[0]!, stockSqFt: 10 },
    ];
    const result = applyStageChange(sampleOrder, "Printed", lowMaterials);
    expect(result.didDeductStock).toBe(true);
    expect(result.materials[0]!.stockSqFt).toBe(0);
  });
});
