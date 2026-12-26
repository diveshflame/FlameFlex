import { calculateAreaSqFt, roundSqFt } from "./pricing";
import type { Material, Order, OrderItem, OrderStage } from "./types";

export function isLowStock(material: Material): boolean {
  return material.stockSqFt <= material.reorderAt;
}

export function calculateOrderAreaByMaterial(
  items: readonly OrderItem[],
): Map<string, number> {
  const areaByMaterial = new Map<string, number>();
  for (const item of items) {
    const area = calculateAreaSqFt(item.widthFt, item.heightFt);
    const current = areaByMaterial.get(item.materialId) ?? 0;
    areaByMaterial.set(item.materialId, roundSqFt(current + area));
  }
  return areaByMaterial;
}

export interface StageChangeResult {
  order: Order;
  materials: Material[];
  didDeductStock: boolean;
}

export function applyStageChange(
  order: Order,
  nextStage: OrderStage,
  materials: readonly Material[],
): StageChangeResult {
  const shouldDeduct = nextStage === "Printed" && !order.stockDeducted;

  if (!shouldDeduct) {
    return {
      order: { ...order, stage: nextStage },
      materials: materials.map((material) => ({ ...material })),
      didDeductStock: false,
    };
  }

  const areaByMaterial = calculateOrderAreaByMaterial(order.items);
  const updatedMaterials = materials.map((material) => {
    const usedSqFt = areaByMaterial.get(material.id) ?? 0;
    if (usedSqFt <= 0) {
      return { ...material };
    }
    return {
      ...material,
      stockSqFt: roundSqFt(Math.max(0, material.stockSqFt - usedSqFt)),
    };
  });

  return {
    order: {
      ...order,
      stage: nextStage,
      stockDeducted: true,
    },
    materials: updatedMaterials,
    didDeductStock: true,
  };
}
