import { describe, expect, it } from "vitest";
import { formatRupees, paiseToRupees, rupeesToPaise } from "./money";
import {
  calculateMoneySummary,
  calculateOrderBalancePaise,
  calculateTotalPaidPaise,
} from "./payments";
import type { Expense, Order } from "./types";

const baseOrder: Order = {
  id: "GS-1002",
  customer: { name: "Kiran", mobile: "9123456789" },
  items: [
    {
      id: "item-1",
      materialId: "sunboard",
      materialName: "Sunboard",
      widthFt: 4,
      heightFt: 2,
      wording: "Dental Clinic",
      colour: "#2563eb",
      ratePaiseSnapshot: 6000,
    },
  ],
  stage: "Printed",
  payments: [
    { id: "p-1", date: "2026-12-25", amountPaise: 30000, note: "UPI advance" },
  ],
  neededBy: "2026-12-27",
  createdAt: "2026-12-25T10:00:00.000Z",
  designAndFinishingPaiseSnapshot: 15000,
  stockDeducted: true,
};

describe("money and payments", () => {
  it("converts and formats integer paise cleanly", () => {
    expect(rupeesToPaise(150)).toBe(15000);
    expect(rupeesToPaise(18.5)).toBe(1850);
    expect(paiseToRupees(15000)).toBe(150);
    expect(formatRupees(15000)).toBe("₹150");
    expect(formatRupees(125050)).toBe("₹1,250.50");
    expect(formatRupees(15000000)).toBe("₹1,50,000");
  });

  it("calculates paid amount and remaining order balance", () => {
    // 8 sq ft * ₹60 = ₹480 + ₹150 = ₹630 (63000 paise); paid ₹300 -> balance ₹330 (33000 paise)
    expect(calculateTotalPaidPaise(baseOrder.payments)).toBe(30000);
    expect(calculateOrderBalancePaise(baseOrder)).toBe(33000);
  });

  it("clamps balance to zero when fully paid or overpaid", () => {
    const paidOrder: Order = {
      ...baseOrder,
      payments: [
        ...baseOrder.payments,
        { id: "p-2", date: "2026-12-26", amountPaise: 40000, note: "Cash" },
      ],
    };
    expect(calculateOrderBalancePaise(paidOrder)).toBe(0);
  });

  it("summarizes received, pending, expenses, and net", () => {
    const expenses: Expense[] = [
      { id: "e-1", date: "2026-12-26", note: "Ink refill", amountPaise: 12000 },
    ];
    const summary = calculateMoneySummary([baseOrder], expenses);
    expect(summary).toEqual({
      receivedPaise: 30000,
      pendingPaise: 33000,
      expensesPaise: 12000,
      netPaise: 18000,
    });
  });
});
