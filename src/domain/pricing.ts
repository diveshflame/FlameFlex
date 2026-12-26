import type { Order, OrderItem } from "./types";

export function roundSqFt(value: number): number {
  return Math.round(value * 100) / 100;
}

export function calculateAreaSqFt(widthFt: number, heightFt: number): number {
  if (!Number.isFinite(widthFt) || !Number.isFinite(heightFt)) {
    return 0;
  }
  if (widthFt <= 0 || heightFt <= 0) {
    return 0;
  }
  return roundSqFt(widthFt * heightFt);
}

export function calculateItemCostPaise(
  widthFt: number,
  heightFt: number,
  ratePaise: number,
): number {
  const area = calculateAreaSqFt(widthFt, heightFt);
  if (area <= 0 || !Number.isFinite(ratePaise) || ratePaise < 0) {
    return 0;
  }
  return Math.round(area * ratePaise);
}

export function calculateOrderItemTotalPaise(item: OrderItem): number {
  return calculateItemCostPaise(
    item.widthFt,
    item.heightFt,
    item.ratePaiseSnapshot,
  );
}

export function calculateOrderTotalPaise(
  order: Pick<Order, "items" | "designAndFinishingPaiseSnapshot">,
): number {
  const itemsTotal = order.items.reduce(
    (sum, item) => sum + calculateOrderItemTotalPaise(item),
    0,
  );
  return itemsTotal + Math.max(0, Math.round(order.designAndFinishingPaiseSnapshot));
}

export interface EstimateBreakdown {
  areaSqFt: number;
  materialCostPaise: number;
  extraChargesPaise: number;
  totalPaise: number;
}

export function calculateEstimatePaise(
  widthFt: number,
  heightFt: number,
  ratePaise: number,
  designAndFinishingPaise: number,
): EstimateBreakdown {
  const areaSqFt = calculateAreaSqFt(widthFt, heightFt);
  const materialCostPaise = calculateItemCostPaise(widthFt, heightFt, ratePaise);
  const extraChargesPaise = Math.max(0, Math.round(designAndFinishingPaise));
  return {
    areaSqFt,
    materialCostPaise,
    extraChargesPaise,
    totalPaise: materialCostPaise + extraChargesPaise,
  };
}
