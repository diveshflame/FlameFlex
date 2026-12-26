"use client";

import { useState } from "react";
import { getShopRepository } from "@/data";
import { isLowStock, type Material } from "@/domain";

interface StockTabProps {
  materials: Material[];
  onDataChange: () => void;
}

export function StockTab({ materials, onDataChange }: StockTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [stockInput, setStockInput] = useState<string>("");
  const [reorderInput, setReorderInput] = useState<string>("");
  const [message, setMessage] = useState<string>("");

  function startEdit(material: Material) {
    setEditingId(material.id);
    setStockInput(String(material.stockSqFt));
    setReorderInput(String(material.reorderAt));
    setMessage("");
  }

  function handleSave(material: Material) {
    const nextStock = Number.parseFloat(stockInput);
    const nextReorder = Number.parseFloat(reorderInput);
    if (!Number.isFinite(nextStock) || nextStock < 0) {
      setMessage("Enter a valid stock quantity in sq ft.");
      return;
    }
    if (!Number.isFinite(nextReorder) || nextReorder < 0) {
      setMessage("Enter a valid reorder level in sq ft.");
      return;
    }

    getShopRepository().updateMaterialStock(
      material.id,
      nextStock,
      nextReorder,
    );
    setEditingId(null);
    setMessage(`Updated stock for ${material.name}.`);
    onDataChange();
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Stock</h2>
        <p className="mt-0.5 text-sm text-slate-600">
          Available sq ft per material. Marking an order Printed deducts area
          once.
        </p>
      </div>

      {message && (
        <p
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-medium text-emerald-800"
        >
          {message}
        </p>
      )}

      <ul className="space-y-3">
        {materials.map((material) => {
          const low = isLowStock(material);
          const isEditing = editingId === material.id;

          return (
            <li
              key={material.id}
              className={`rounded-2xl border bg-white p-4 shadow-sm ${
                low ? "border-red-300" : "border-slate-200"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-slate-900">
                      {material.name}
                    </h3>
                    {low && (
                      <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-800">
                        Low stock
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Reorder level: {material.reorderAt} sq ft
                  </p>
                </div>

                <div className="text-right">
                  <p
                    className={`text-lg font-bold ${
                      low ? "text-red-700" : "text-slate-900"
                    }`}
                  >
                    {material.stockSqFt} sq ft
                  </p>
                </div>
              </div>

              {isEditing ? (
                <div className="mt-4 space-y-3 border-t border-slate-100 pt-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor={`stock-${material.id}`}
                        className="block text-xs font-medium text-slate-700"
                      >
                        Stock (sq ft)
                      </label>
                      <input
                        id={`stock-${material.id}`}
                        type="number"
                        inputMode="decimal"
                        min="0"
                        step="1"
                        value={stockInput}
                        onChange={(e) => setStockInput(e.target.value)}
                        className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-orange-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`reorder-${material.id}`}
                        className="block text-xs font-medium text-slate-700"
                      >
                        Reorder at (sq ft)
                      </label>
                      <input
                        id={`reorder-${material.id}`}
                        type="number"
                        inputMode="decimal"
                        min="0"
                        step="1"
                        value={reorderInput}
                        onChange={(e) => setReorderInput(e.target.value)}
                        className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-orange-600 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleSave(material)}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-100"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-3 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => startEdit(material)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                  >
                    Update stock
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
