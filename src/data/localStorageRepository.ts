import {
  applyStageChange,
  roundSqFt,
  type Expense,
  type ExtraCharges,
  type Material,
  type Order,
  type OrderStage,
  type ShopSnapshot,
} from "@/domain";
import type {
  CreateOrderInput,
  ShopRepository,
  StageUpdateResult,
} from "./repository";
import { createSeedSnapshot } from "./seed";

const STORAGE_KEY = "glowsign_prototype_v1";

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function cloneSnapshot(snapshot: ShopSnapshot): ShopSnapshot {
  return JSON.parse(JSON.stringify(snapshot)) as ShopSnapshot;
}

function isValidSnapshot(value: unknown): value is ShopSnapshot {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const candidate = value as Partial<ShopSnapshot>;
  return (
    Array.isArray(candidate.materials) &&
    Array.isArray(candidate.orders) &&
    Array.isArray(candidate.expenses) &&
    typeof candidate.nextOrderNumber === "number" &&
    typeof candidate.extraCharges === "object" &&
    candidate.extraCharges !== null &&
    typeof candidate.extraCharges.designAndFinishingPaise === "number"
  );
}

class LocalStorageShopRepository implements ShopRepository {
  private cachedSnapshot: ShopSnapshot | null = null;
  private listeners = new Set<() => void>();

  private notify(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private read(): ShopSnapshot {
    if (!isBrowser()) {
      if (!this.cachedSnapshot) {
        this.cachedSnapshot = createSeedSnapshot();
      }
      return this.cachedSnapshot;
    }

    if (this.cachedSnapshot) {
      return this.cachedSnapshot;
    }

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (isValidSnapshot(parsed)) {
          this.cachedSnapshot = parsed;
          return this.cachedSnapshot;
        }
      }
    } catch {
      // Fall through to seed data if storage is unavailable or corrupted
    }

    const seed = createSeedSnapshot();
    this.write(seed);
    return this.cachedSnapshot ?? seed;
  }

  private write(snapshot: ShopSnapshot): void {
    const copy = cloneSnapshot(snapshot);
    this.cachedSnapshot = copy;
    if (isBrowser()) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(copy));
      } catch {
        // Ignore quota errors in prototype mode
      }
    }
    this.notify();
  }

  getSnapshot(): ShopSnapshot {
    return this.read();
  }

  createOrder(input: CreateOrderInput): Order {
    const snapshot = cloneSnapshot(this.read());
    const material = snapshot.materials.find((m) => m.id === input.materialId);
    if (!material) {
      throw new Error(`Unknown material: ${input.materialId}`);
    }

    const orderNumber = snapshot.nextOrderNumber;
    const orderId = `GS-${orderNumber}`;
    const newOrder: Order = {
      id: orderId,
      customer: {
        name: input.customerName.trim(),
        mobile: input.customerMobile.trim(),
      },
      items: [
        {
          id: `item-${orderNumber}-1`,
          materialId: material.id,
          materialName: material.name,
          widthFt: roundSqFt(input.widthFt),
          heightFt: roundSqFt(input.heightFt),
          wording: input.wording.trim(),
          colour: input.colour,
          ratePaiseSnapshot: material.ratePaise,
          ...(input.attachmentName ? { attachmentName: input.attachmentName } : {}),
        },
      ],
      stage: "New",
      payments: [],
      neededBy: input.neededBy,
      createdAt: new Date().toISOString(),
      designAndFinishingPaiseSnapshot:
        snapshot.extraCharges.designAndFinishingPaise,
      stockDeducted: false,
    };

    snapshot.orders = [newOrder, ...snapshot.orders];
    snapshot.nextOrderNumber = orderNumber + 1;
    this.write(snapshot);
    return newOrder;
  }

  updateOrderStage(
    orderId: string,
    nextStage: OrderStage,
  ): StageUpdateResult | null {
    const snapshot = cloneSnapshot(this.read());
    const index = snapshot.orders.findIndex((o) => o.id === orderId);
    if (index === -1) {
      return null;
    }

    const existing = snapshot.orders[index];
    if (!existing) {
      return null;
    }

    const result = applyStageChange(existing, nextStage, snapshot.materials);
    snapshot.orders[index] = result.order;
    snapshot.materials = result.materials;
    this.write(snapshot);

    return {
      order: result.order,
      didDeductStock: result.didDeductStock,
    };
  }

  addPayment(
    orderId: string,
    amountPaise: number,
    note: string,
    date: string,
  ): Order | null {
    const snapshot = cloneSnapshot(this.read());
    const index = snapshot.orders.findIndex((o) => o.id === orderId);
    if (index === -1) {
      return null;
    }

    const existing = snapshot.orders[index];
    if (!existing) {
      return null;
    }

    const cleanAmount = Math.max(0, Math.round(amountPaise));
    if (cleanAmount <= 0) {
      return existing;
    }

    const updatedOrder: Order = {
      ...existing,
      payments: [
        ...existing.payments,
        {
          id: `pay-${Date.now()}`,
          date,
          amountPaise: cleanAmount,
          note: note.trim() || "Payment received",
        },
      ],
    };

    snapshot.orders[index] = updatedOrder;
    this.write(snapshot);
    return updatedOrder;
  }

  updateMaterialStock(
    materialId: string,
    stockSqFt: number,
    reorderAt: number,
  ): Material | null {
    const snapshot = cloneSnapshot(this.read());
    const index = snapshot.materials.findIndex((m) => m.id === materialId);
    if (index === -1) {
      return null;
    }

    const existing = snapshot.materials[index];
    if (!existing) {
      return null;
    }

    const updated: Material = {
      ...existing,
      stockSqFt: roundSqFt(Math.max(0, stockSqFt)),
      reorderAt: roundSqFt(Math.max(0, reorderAt)),
    };

    snapshot.materials[index] = updated;
    this.write(snapshot);
    return updated;
  }

  updateMaterialRate(materialId: string, ratePaise: number): Material | null {
    const snapshot = cloneSnapshot(this.read());
    const index = snapshot.materials.findIndex((m) => m.id === materialId);
    if (index === -1) {
      return null;
    }

    const existing = snapshot.materials[index];
    if (!existing) {
      return null;
    }

    const updated: Material = {
      ...existing,
      ratePaise: Math.max(0, Math.round(ratePaise)),
    };

    snapshot.materials[index] = updated;
    this.write(snapshot);
    return updated;
  }

  updateExtraCharges(extraCharges: ExtraCharges): ExtraCharges {
    const snapshot = cloneSnapshot(this.read());
    const updated: ExtraCharges = {
      designAndFinishingPaise: Math.max(
        0,
        Math.round(extraCharges.designAndFinishingPaise),
      ),
    };
    snapshot.extraCharges = updated;
    this.write(snapshot);
    return updated;
  }

  addExpense(date: string, note: string, amountPaise: number): Expense {
    const snapshot = cloneSnapshot(this.read());
    const newExpense: Expense = {
      id: `exp-${Date.now()}`,
      date,
      note: note.trim(),
      amountPaise: Math.max(0, Math.round(amountPaise)),
    };
    snapshot.expenses = [newExpense, ...snapshot.expenses];
    this.write(snapshot);
    return newExpense;
  }

  resetSampleData(): ShopSnapshot {
    const seed = createSeedSnapshot();
    this.write(seed);
    return cloneSnapshot(seed);
  }
}

let repositoryInstance: ShopRepository | null = null;

export function getShopRepository(): ShopRepository {
  if (!repositoryInstance) {
    repositoryInstance = new LocalStorageShopRepository();
  }
  return repositoryInstance;
}
