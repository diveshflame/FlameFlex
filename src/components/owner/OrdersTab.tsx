"use client";

import { useState, type FormEvent } from "react";
import { getShopRepository } from "@/data";
import {
  calculateAreaSqFt,
  calculateOrderBalancePaise,
  calculateOrderTotalPaise,
  calculateTotalPaidPaise,
  formatRupees,
  ORDER_STAGES,
  rupeesToPaise,
  type Order,
  type OrderStage,
} from "@/domain";

interface OrdersTabProps {
  orders: Order[];
  selectedOrderId: string | null;
  onSelectOrder: (orderId: string | null) => void;
  onDataChange: () => void;
}

function getTodayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function OrdersTab({
  orders,
  selectedOrderId,
  onSelectOrder,
  onDataChange,
}: OrdersTabProps) {
  const [stageFilter, setStageFilter] = useState<OrderStage | "All">("All");
  const [paymentAmount, setPaymentAmount] = useState<string>("");
  const [paymentNote, setPaymentNote] = useState<string>("UPI");
  const [paymentDate, setPaymentDate] = useState<string>(getTodayIso);
  const [statusMessage, setStatusMessage] = useState<string>("");

  const selectedOrder =
    orders.find((order) => order.id === selectedOrderId) ?? null;

  const filteredOrders =
    stageFilter === "All"
      ? orders
      : orders.filter((order) => order.stage === stageFilter);

  function handleStageChange(orderId: string, nextStage: OrderStage) {
    const result = getShopRepository().updateOrderStage(orderId, nextStage);
    if (!result) {
      return;
    }
    if (result.didDeductStock) {
      setStatusMessage("Marked Printed and deducted material area from stock.");
    } else if (nextStage === "Printed" && result.order.stockDeducted) {
      setStatusMessage("Stage set to Printed (stock was already deducted once).");
    } else {
      setStatusMessage(`Stage updated to ${nextStage}.`);
    }
    onDataChange();
  }

  function handleRecordPayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedOrder) {
      return;
    }
    const rupees = Number.parseFloat(paymentAmount);
    if (!Number.isFinite(rupees) || rupees <= 0) {
      setStatusMessage("Enter a valid payment amount in rupees.");
      return;
    }

    getShopRepository().addPayment(
      selectedOrder.id,
      rupeesToPaise(rupees),
      paymentNote,
      paymentDate || getTodayIso(),
    );
    setPaymentAmount("");
    setStatusMessage(`Recorded payment of ${formatRupees(rupeesToPaise(rupees))}.`);
    onDataChange();
  }

  if (selectedOrder) {
    const item = selectedOrder.items[0];
    const totalPaise = calculateOrderTotalPaise(selectedOrder);
    const paidPaise = calculateTotalPaidPaise(selectedOrder.payments);
    const balancePaise = calculateOrderBalancePaise(selectedOrder);
    const areaSqFt = item ? calculateAreaSqFt(item.widthFt, item.heightFt) : 0;

    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setStatusMessage("");
              onSelectOrder(null);
            }}
            className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            ← Back to orders
          </button>
          <span className="rounded-md bg-slate-200 px-2.5 py-1 text-xs font-bold text-slate-800">
            {selectedOrder.id}
          </span>
        </div>

        {statusMessage && (
          <p
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-medium text-emerald-800"
          >
            {statusMessage}
          </p>
        )}

        {/* Order summary */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {selectedOrder.customer.name}
              </h2>
              <p className="text-sm text-slate-600">
                Mobile: {selectedOrder.customer.mobile}
              </p>
            </div>
            <p className="text-xs font-medium text-slate-600">
              Needed by:{" "}
              <span className="font-semibold text-slate-900">
                {selectedOrder.neededBy}
              </span>
            </p>
          </div>

          {item && (
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-slate-900">
                  {item.materialName}
                </p>
                <span className="text-xs font-medium text-slate-700">
                  {item.widthFt} × {item.heightFt} ft ({areaSqFt} sq ft)
                </span>
              </div>
              <p className="mt-1.5 text-slate-700">
                <span className="font-medium">Wording:</span> {item.wording}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    style={{ backgroundColor: item.colour }}
                    className="inline-block h-4 w-4 rounded-full border border-slate-300"
                  />
                  Colour {item.colour}
                </span>
                <span>
                  Saved rate: {formatRupees(item.ratePaiseSnapshot)}/sq ft
                </span>
                <span>
                  Design & finishing:{" "}
                  {formatRupees(selectedOrder.designAndFinishingPaiseSnapshot)}
                </span>
              </div>
              {item.attachmentName && (
                <p className="mt-1.5 text-xs text-slate-600">
                  File name: <span className="font-medium">{item.attachmentName}</span>
                </p>
              )}
            </div>
          )}
        </section>

        {/* Stage control */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-900">Stage</h3>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                selectedOrder.stockDeducted
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-slate-100 text-slate-700"
              }`}
            >
              {selectedOrder.stockDeducted
                ? "Stock deducted"
                : "Stock not deducted yet"}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Marking Printed deducts material area from stock once.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {ORDER_STAGES.map((stage) => {
              const isActive = selectedOrder.stage === stage;
              return (
                <button
                  key={stage}
                  type="button"
                  onClick={() => handleStageChange(selectedOrder.id, stage)}
                  aria-pressed={isActive}
                  className={`min-h-[44px] rounded-lg border px-3.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "border-orange-600 bg-orange-600 text-white"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {stage}
                </button>
              );
            })}
          </div>
        </section>

        {/* Payments */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <h3 className="text-base font-semibold text-slate-900">Payments</h3>

          <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center">
            <div>
              <p className="text-xs text-slate-600">Total</p>
              <p className="mt-0.5 text-sm font-bold text-slate-900">
                {formatRupees(totalPaise)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-600">Paid</p>
              <p className="mt-0.5 text-sm font-bold text-emerald-700">
                {formatRupees(paidPaise)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-600">Balance</p>
              <p className="mt-0.5 text-sm font-bold text-orange-700">
                {formatRupees(balancePaise)}
              </p>
            </div>
          </div>

          {selectedOrder.payments.length > 0 && (
            <ul className="mt-3 divide-y divide-slate-100 text-sm">
              {selectedOrder.payments.map((payment) => (
                <li
                  key={payment.id}
                  className="flex items-center justify-between py-2"
                >
                  <div>
                    <p className="font-medium text-slate-900">{payment.note}</p>
                    <p className="text-xs text-slate-500">{payment.date}</p>
                  </div>
                  <p className="font-semibold text-emerald-700">
                    +{formatRupees(payment.amountPaise)}
                  </p>
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={handleRecordPayment} className="mt-4 space-y-3 border-t border-slate-200 pt-4">
            <p className="text-sm font-semibold text-slate-900">
              Record payment
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="payment-amount"
                  className="block text-xs font-medium text-slate-700"
                >
                  Amount (₹)
                </label>
                <input
                  id="payment-amount"
                  type="number"
                  inputMode="decimal"
                  min="1"
                  step="1"
                  required
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  placeholder="e.g. 300"
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-orange-600 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="payment-note"
                  className="block text-xs font-medium text-slate-700"
                >
                  Mode / note
                </label>
                <input
                  id="payment-note"
                  type="text"
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  placeholder="Cash or UPI"
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-orange-600 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="payment-date"
                  className="block text-xs font-medium text-slate-700"
                >
                  Date
                </label>
                <input
                  id="payment-date"
                  type="date"
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-orange-600 focus:outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800 sm:w-auto"
            >
              Add payment
            </button>
          </form>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Orders</h2>
        <p className="mt-0.5 text-sm text-slate-600">
          Tap an order to update stage or record payments.
        </p>
      </div>

      {/* Stage filter */}
      <div className="flex flex-wrap gap-2">
        {(["All", ...ORDER_STAGES] as const).map((stage) => {
          const active = stageFilter === stage;
          return (
            <button
              key={stage}
              type="button"
              onClick={() => setStageFilter(stage)}
              className={`min-h-[44px] rounded-lg border px-3 text-xs font-semibold transition-colors ${
                active
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              {stage}
            </button>
          );
        })}
      </div>

      {filteredOrders.length === 0 ? (
        <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
          No orders in this stage.
        </p>
      ) : (
        <ul className="space-y-3">
          {filteredOrders.map((order) => {
            const item = order.items[0];
            const totalPaise = calculateOrderTotalPaise(order);
            const balancePaise = calculateOrderBalancePaise(order);
            return (
              <li key={order.id}>
                <button
                  type="button"
                  onClick={() => {
                    setStatusMessage("");
                    onSelectOrder(order.id);
                  }}
                  className="w-full rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-colors hover:border-orange-300 hover:bg-orange-50/20"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-semibold text-slate-900">
                          {order.customer.name}
                        </span>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                          {order.id}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        {item
                          ? `${item.materialName} · ${item.widthFt} × ${item.heightFt} ft`
                          : "Order"}{" "}
                        · Needed {order.neededBy}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-orange-800">
                      {order.stage}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                    <span className="text-slate-600">
                      Total:{" "}
                      <strong className="text-slate-900">
                        {formatRupees(totalPaise)}
                      </strong>
                    </span>
                    <span
                      className={
                        balancePaise > 0
                          ? "font-semibold text-orange-700"
                          : "font-semibold text-emerald-700"
                      }
                    >
                      {balancePaise > 0
                        ? `Balance ${formatRupees(balancePaise)}`
                        : "Paid"}
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
