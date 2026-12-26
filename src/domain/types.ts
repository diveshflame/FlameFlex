export const ORDER_STAGES = [
  "New",
  "Quoted",
  "Proof approved",
  "Printed",
  "Delivered",
] as const;

export type OrderStage = (typeof ORDER_STAGES)[number];

export interface Material {
  id: string;
  name: string;
  description: string;
  ecoFriendly?: boolean;
  ratePaise: number;
  stockSqFt: number;
  reorderAt: number;
}

export interface ExtraCharges {
  designAndFinishingPaise: number;
}

export interface OrderItem {
  id: string;
  materialId: string;
  materialName: string;
  widthFt: number;
  heightFt: number;
  wording: string;
  colour: string;
  ratePaiseSnapshot: number;
  attachmentName?: string;
}

export interface Payment {
  id: string;
  date: string;
  amountPaise: number;
  note: string;
}

export interface CustomerInfo {
  name: string;
  mobile: string;
}

export interface Order {
  id: string;
  customer: CustomerInfo;
  items: OrderItem[];
  stage: OrderStage;
  payments: Payment[];
  neededBy: string;
  createdAt: string;
  designAndFinishingPaiseSnapshot: number;
  stockDeducted: boolean;
}

export interface Expense {
  id: string;
  date: string;
  note: string;
  amountPaise: number;
}

export interface ShopSnapshot {
  materials: Material[];
  extraCharges: ExtraCharges;
  orders: Order[];
  expenses: Expense[];
  nextOrderNumber: number;
}
