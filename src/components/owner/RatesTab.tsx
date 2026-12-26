"use client";

import { useState, type FormEvent } from "react";
import { getShopRepository } from "@/data";
import {
  formatRupees,
  paiseToRupees,
  rupeesToPaise,
  type ExtraCharges,
  type Material,
} from "@/domain";

interface RatesTabProps {
  materials: Material[];
  extraCharges: ExtraCharges;
  onDataChange: () => void;
}

export function RatesTab({
  materials,
  extraCharges,
  onDataChange,
}: RatesTabProps) {
  const [rateDrafts, setRateDrafts] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      materials.map((material) => [
        material.id,
        String(paiseToRupees(material.ratePaise)),
      ]),
    ),
  );
  const [designFeeDraft, setDesignFeeDraft] = useState<string>(() =>
    String(paiseToRupees(extraCharges.designAndFinishingPaise)),
  );
  const [message, setMessage] = useState<string>("");

  function handleSaveMaterialRate(material: Material) {
    const raw = rateDrafts[material.id] ?? String(paiseToRupees(material.ratePaise));
    const rupees = Number.parseFloat(raw);
    if (!Number.isFinite(rupees) || rupees < 0) {
      setMessage(`Enter a valid rate for ${material.name}.`);
      return;
    }

    const paise = rupeesToPaise(rupees);
    getShopRepository().updateMaterialRate(material.id, paise);
    setMessage(
      `Saved ${material.name} rate as ${formatRupees(paise)}/sq ft.`,
    );
    onDataChange();
  }

  function handleSaveExtraCharges(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const rupees = Number.parseFloat(designFeeDraft);
    if (!Number.isFinite(rupees) || rupees < 0) {
      setMessage("Enter a valid design & finishing amount.");
      return;
    }

    const paise = rupeesToPaise(rupees);
    getShopRepository().updateExtraCharges({
      designAndFinishingPaise: paise,
    });
    setMessage(`Saved design & finishing charge as ${formatRupees(paise)}.`);
    onDataChange();
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Rates</h2>
        <p className="mt-0.5 text-sm text-slate-600">
          Edit material rates per sq ft and flat extra charges. Existing orders
          keep the rates they were made with.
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

      {/* Material rates */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <h3 className="text-base font-semibold text-slate-900">
          Material rates (per sq ft)
        </h3>
        <ul className="mt-3 divide-y divide-slate-100">
          {materials.map((material) => {
            const value =
              rateDrafts[material.id] ??
              String(paiseToRupees(material.ratePaise));
            return (
              <li
                key={material.id}
                className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-end sm:justify-between"
              >
                <div className="min-w-0">
                  <label
                    htmlFor={`rate-${material.id}`}
                    className="block text-sm font-semibold text-slate-900"
                  >
                    {material.name}
                  </label>
                  <p className="text-xs text-slate-500">
                    Current: {formatRupees(material.ratePaise)}/sq ft
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    id={`rate-${material.id}`}
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="1"
                    value={value}
                    onChange={(e) =>
                      setRateDrafts((prev) => ({
                        ...prev,
                        [material.id]: e.target.value,
                      }))
                    }
                    className="min-h-[44px] w-28 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-orange-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveMaterialRate(material)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800"
                  >
                    Save
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Extra charges */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <h3 className="text-base font-semibold text-slate-900">
          Extra charges (per order)
        </h3>
        <form
          onSubmit={handleSaveExtraCharges}
          className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <label
              htmlFor="design-finishing-rate"
              className="block text-sm font-semibold text-slate-900"
            >
              Design & finishing (₹)
            </label>
            <p className="text-xs text-slate-500">
              Current: {formatRupees(extraCharges.designAndFinishingPaise)} per
              order
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              id="design-finishing-rate"
              type="number"
              inputMode="decimal"
              min="0"
              step="1"
              value={designFeeDraft}
              onChange={(e) => setDesignFeeDraft(e.target.value)}
              className="min-h-[44px] w-28 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-orange-600 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Save
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
