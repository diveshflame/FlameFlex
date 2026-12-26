"use client";

import {
  calculateMoneySummary,
  calculateOrderBalancePaise,
  formatRupees,
  isLowStock,
  type Order,
  type ShopSnapshot,
} from "@/domain";

interface TodayTabProps {
  snapshot: ShopSnapshot;
  onSelectOrder: (orderId: string) => void;
  onGoToStock: () => void;
}

function getTodayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDueLabel(neededBy: string, todayIso: string): string {
  if (neededBy < todayIso) {
    return `Overdue (${neededBy})`;
  }
  if (neededBy === todayIso) {
    return "Due today";
  }
  return `Due ${neededBy}`;
}

export function TodayTab({
  snapshot,
  onSelectOrder,
  onGoToStock,
}: TodayTabProps) {
  const todayIso = getTodayIso();
  const activeOrders: Order[] = snapshot.orders
    .filter((order) => order.stage !== "Delivered")
    .sort((a, b) => a.neededBy.localeCompare(b.neededBy));

  const lowStockMaterials = snapshot.materials.filter(isLowStock);
  const moneySummary = calculateMoneySummary(snapshot.orders, snapshot.expenses);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Today</h2>
        <p className="mt-0.5 text-sm text-slate-600">
          Jobs due, balance to collect, and low stock.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-600">Open jobs</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {activeOrders.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-600">
            Balance to collect
          </p>
          <p className="mt-1 text-2xl font-bold text-orange-700">
            {formatRupees(moneySummary.pendingPaise)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-600">Low stock items</p>
          <p
            className={`mt-1 text-2xl font-bold ${
              lowStockMaterials.length > 0 ? "text-red-700" : "text-emerald-700"
            }`}
          >
            {lowStockMaterials.length}
          </p>
        </div>
      </div>

      {/* Jobs due */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <h3 className="text-base font-semibold text-slate-900">Jobs due</h3>
        {activeOrders.length === 0 ? (
          <p className="mt-3 text-sm text-slate-600">
            No open jobs right now.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {activeOrders.map((order) => {
              const item = order.items[0];
              const balance = calculateOrderBalancePaise(order);
              const isUrgent = order.neededBy <= todayIso;
              return (
                <li key={order.id} className="py-2.5 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    onClick={() => onSelectOrder(order.id)}
                    className="flex min-h-[56px] w-full items-center justify-between gap-3 rounded-xl px-2 py-2 text-left hover:bg-slate-50"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900">
                          {order.customer.name}
                        </span>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                          {order.id}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-slate-600">
                        {item
                          ? `${item.materialName} · ${item.widthFt} × ${item.heightFt} ft`
                          : "Order"}
                      </p>
                      <p
                        className={`mt-0.5 text-xs font-medium ${
                          isUrgent ? "text-red-700" : "text-slate-600"
                        }`}
                      >
                        {formatDueLabel(order.neededBy, todayIso)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className="inline-block rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-orange-800">
                        {order.stage}
                      </span>
                      <p className="mt-1 text-xs font-medium text-slate-700">
                        Due: {formatRupees(balance)}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Low stock */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-slate-900">Low stock</h3>
          <button
            type="button"
            onClick={onGoToStock}
            className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-medium text-orange-700 hover:underline"
          >
            Manage stock
          </button>
        </div>
        {lowStockMaterials.length === 0 ? (
          <p className="mt-2 text-sm text-emerald-700">
            All materials are above reorder level.
          </p>
        ) : (
          <ul className="mt-2 space-y-2">
            {lowStockMaterials.map((material) => (
              <li
                key={material.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm"
              >
                <div>
                  <p className="font-semibold text-red-900">{material.name}</p>
                  <p className="text-xs text-red-700">
                    Reorder at {material.reorderAt} sq ft
                  </p>
                </div>
                <p className="font-bold text-red-800">
                  {material.stockSqFt} sq ft left
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
