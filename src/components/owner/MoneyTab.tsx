"use client";

import { useState, type FormEvent } from "react";
import { getShopRepository } from "@/data";
import {
  calculateMoneySummary,
  formatRupees,
  rupeesToPaise,
  type Expense,
  type Order,
} from "@/domain";

interface MoneyTabProps {
  orders: Order[];
  expenses: Expense[];
  onDataChange: () => void;
}

function getTodayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function MoneyTab({ orders, expenses, onDataChange }: MoneyTabProps) {
  const [date, setDate] = useState<string>(getTodayIso);
  const [note, setNote] = useState<string>("");
  const [amountInput, setAmountInput] = useState<string>("");
  const [message, setMessage] = useState<string>("");

  const summary = calculateMoneySummary(orders, expenses);

  function handleAddExpense(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const rupees = Number.parseFloat(amountInput);
    if (!note.trim()) {
      setMessage("Enter a short note for the expense.");
      return;
    }
    if (!Number.isFinite(rupees) || rupees <= 0) {
      setMessage("Enter a valid expense amount in rupees.");
      return;
    }

    const amountPaise = rupeesToPaise(rupees);
    getShopRepository().addExpense(date || getTodayIso(), note.trim(), amountPaise);
    setNote("");
    setAmountInput("");
    setMessage(`Added expense of ${formatRupees(amountPaise)}.`);
    onDataChange();
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Money</h2>
        <p className="mt-0.5 text-sm text-slate-600">
          Received payments, pending balances, and shop expenses.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-600">Received</p>
          <p className="mt-1 text-xl font-bold text-emerald-700">
            {formatRupees(summary.receivedPaise)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-600">Pending</p>
          <p className="mt-1 text-xl font-bold text-orange-700">
            {formatRupees(summary.pendingPaise)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-600">Expenses</p>
          <p className="mt-1 text-xl font-bold text-red-700">
            {formatRupees(summary.expensesPaise)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-600">Net</p>
          <p className="mt-1 text-xl font-bold text-slate-900">
            {formatRupees(summary.netPaise)}
          </p>
        </div>
      </div>

      {/* Add expense */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <h3 className="text-base font-semibold text-slate-900">Add expense</h3>
        {message && (
          <p
            role="status"
            className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-sm font-medium text-emerald-800"
          >
            {message}
          </p>
        )}
        <form onSubmit={handleAddExpense} className="mt-3 space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label
                htmlFor="expense-date"
                className="block text-xs font-medium text-slate-700"
              >
                Date
              </label>
              <input
                id="expense-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-orange-600 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="expense-note"
                className="block text-xs font-medium text-slate-700"
              >
                Note
              </label>
              <input
                id="expense-note"
                type="text"
                required
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Flex roll, ink, rent"
                className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-orange-600 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="expense-amount"
                className="block text-xs font-medium text-slate-700"
              >
                Amount (₹)
              </label>
              <input
                id="expense-amount"
                type="number"
                inputMode="decimal"
                min="1"
                step="1"
                required
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                placeholder="e.g. 500"
                className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-orange-600 focus:outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800 sm:w-auto"
          >
            Save expense
          </button>
        </form>
      </section>

      {/* Expenses list */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <h3 className="text-base font-semibold text-slate-900">Expenses</h3>
        {expenses.length === 0 ? (
          <p className="mt-2 text-sm text-slate-600">No expenses recorded.</p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100 text-sm">
            {expenses.map((expense) => (
              <li
                key={expense.id}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <div>
                  <p className="font-medium text-slate-900">{expense.note}</p>
                  <p className="text-xs text-slate-500">{expense.date}</p>
                </div>
                <p className="font-semibold text-red-700">
                  -{formatRupees(expense.amountPaise)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
