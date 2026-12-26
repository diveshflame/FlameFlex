import type {
  Expense,
  ExtraCharges,
  Material,
  Order,
  OrderStage,
  ShopSnapshot,
} from "@/domain";

export interface CreateOrderInput {
  customerName: string;
  customerMobile: string;
  materialId: string;
  widthFt: number;
  heightFt: number;
  wording: string;
  colour: string;
  neededBy: string;
  attachmentName?: string;
}

export interface StageUpdateResult {
  order: Order;
  didDeductStock: boolean;
}

export interface ShopRepository {
  getSnapshot(): ShopSnapshot;
  subscribe(listener: () => void): () => void;
  createOrder(input: CreateOrderInput): Order;
  updateOrderStage(orderId: string, nextStage: OrderStage): StageUpdateResult | null;
  addPayment(
    orderId: string,
    amountPaise: number,
    note: string,
    date: string,
  ): Order | null;
  updateMaterialStock(
    materialId: string,
    stockSqFt: number,
    reorderAt: number,
  ): Material | null;
  updateMaterialRate(materialId: string, ratePaise: number): Material | null;
  updateExtraCharges(extraCharges: ExtraCharges): ExtraCharges;
  addExpense(date: string, note: string, amountPaise: number): Expense;
  resetSampleData(): ShopSnapshot;
}
