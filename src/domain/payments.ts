import { calculateOrderTotalPaise } from "./pricing";
import type { Expense, Order, Payment } from "./types";

export function calculateTotalPaidPaise(payments: readonly Payment[]): number {
  return payments.reduce(
    (sum, payment) => sum + Math.max(0, Math.round(payment.amountPaise)),
    0,
  );
}

export function calculateOrderBalancePaise(order: Order): number {
  const total = calculateOrderTotalPaise(order);
  const paid = calculateTotalPaidPaise(order.payments);
  return Math.max(0, total - paid);
}

export interface MoneySummary {
  receivedPaise: number;
  pendingPaise: number;
  expensesPaise: number;
  netPaise: number;
}

export function calculateMoneySummary(
  orders: readonly Order[],
  expenses: readonly Expense[],
): MoneySummary {
  const receivedPaise = orders.reduce(
    (sum, order) => sum + calculateTotalPaidPaise(order.payments),
    0,
  );
  const pendingPaise = orders.reduce(
    (sum, order) => sum + calculateOrderBalancePaise(order),
    0,
  );
  const expensesPaise = expenses.reduce(
    (sum, expense) => sum + Math.max(0, Math.round(expense.amountPaise)),
    0,
  );

  return {
    receivedPaise,
    pendingPaise,
    expensesPaise,
    netPaise: receivedPaise - expensesPaise,
  };
}
