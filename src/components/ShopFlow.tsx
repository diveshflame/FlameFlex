"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useShopSnapshot } from "@/components/useShopSnapshot";
import { SHOP_CONFIG } from "@/config/shop";
import { getShopRepository } from "@/data";
import {
  buildWhatsAppUrl,
  calculateEstimatePaise,
  formatRupees,
  isValidDimensionFt,
  isValidIndianMobile,
  type Order,
} from "@/domain";

interface SizePreset {
  label: string;
  widthFt: number;
  heightFt: number;
}

const SIZE_PRESETS: readonly SizePreset[] = [
  { label: "3 × 2 ft", widthFt: 3, heightFt: 2 },
  { label: "6 × 3 ft", widthFt: 6, heightFt: 3 },
  { label: "8 × 4 ft", widthFt: 8, heightFt: 4 },
  { label: "10 × 4 ft", widthFt: 10, heightFt: 4 },
];

interface ColourOption {
  name: string;
  hex: string;
  textClass: string;
}

const COLOUR_OPTIONS: readonly ColourOption[] = [
  { name: "Orange", hex: "#ea580c", textClass: "text-white" },
  { name: "Blue", hex: "#1d4ed8", textClass: "text-white" },
  { name: "Green", hex: "#15803d", textClass: "text-white" },
  { name: "Red", hex: "#b91c1c", textClass: "text-white" },
  { name: "Yellow", hex: "#facc15", textClass: "text-slate-900" },
  { name: "White", hex: "#ffffff", textClass: "text-slate-900" },
  { name: "Black", hex: "#0f172a", textClass: "text-white" },
];

function getDefaultNeededByDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 2);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function ShopFlow() {
  const snapshot = useShopSnapshot();

  const [selectedMaterialId, setSelectedMaterialId] = useState<string>("");
  const [widthInput, setWidthInput] = useState<string>("6");
  const [heightInput, setHeightInput] = useState<string>("3");
  const [colour, setColour] = useState<string>(COLOUR_OPTIONS[0]!.hex);
  const [wording, setWording] = useState<string>("");

  const [customerName, setCustomerName] = useState<string>("");
  const [customerMobile, setCustomerMobile] = useState<string>("");
  const [neededBy, setNeededBy] = useState<string>(getDefaultNeededByDate);
  const [attachmentName, setAttachmentName] = useState<string>("");

  const [errorMessage, setErrorMessage] = useState<string>("");
  const [submittedOrder, setSubmittedOrder] = useState<Order | null>(null);

  const materials = snapshot?.materials ?? [];
  const extraCharges = snapshot?.extraCharges ?? {
    designAndFinishingPaise: 15000,
  };
  const loaded = snapshot !== null;

  const selectedMaterial =
    materials.find((m) => m.id === selectedMaterialId) ?? materials[0];

  const widthFt = Number.parseFloat(widthInput);
  const heightFt = Number.parseFloat(heightInput);
  const validSize =
    isValidDimensionFt(widthFt) && isValidDimensionFt(heightFt);

  const estimate = calculateEstimatePaise(
    validSize ? widthFt : 0,
    validSize ? heightFt : 0,
    selectedMaterial?.ratePaise ?? 0,
    extraCharges.designAndFinishingPaise,
  );

  const selectedColourOption =
    COLOUR_OPTIONS.find((option) => option.hex === colour) ?? COLOUR_OPTIONS[0]!;

  function handlePresetClick(preset: SizePreset) {
    setWidthInput(String(preset.widthFt));
    setHeightInput(String(preset.heightFt));
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setAttachmentName(file ? file.name : "");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    if (!selectedMaterial) {
      setErrorMessage("Please choose a product.");
      return;
    }
    if (!validSize) {
      setErrorMessage("Enter a valid width and height in feet (between 0.5 and 100).");
      return;
    }
    if (!customerName.trim()) {
      setErrorMessage("Please enter your name.");
      return;
    }
    if (!isValidIndianMobile(customerMobile)) {
      setErrorMessage("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!neededBy) {
      setErrorMessage("Please choose a needed-by date.");
      return;
    }

    const order = getShopRepository().createOrder({
      customerName: customerName.trim(),
      customerMobile: customerMobile.trim(),
      materialId: selectedMaterial.id,
      widthFt,
      heightFt,
      wording: wording.trim() || "Custom print",
      colour,
      neededBy,
      ...(attachmentName ? { attachmentName } : {}),
    });

    setSubmittedOrder(order);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleStartAnother() {
    setSubmittedOrder(null);
    setWording("");
    setCustomerName("");
    setCustomerMobile("");
    setNeededBy(getDefaultNeededByDate());
    setAttachmentName("");
    setErrorMessage("");
  }

  if (!loaded) {
    return (
      <main className="mx-auto min-h-screen max-w-2xl px-4 py-6">
        <p className="text-sm text-slate-600">Loading products…</p>
      </main>
    );
  }

  if (submittedOrder) {
    const item = submittedOrder.items[0];
    const whatsappUrl = buildWhatsAppUrl(
      SHOP_CONFIG.whatsappNumber,
      submittedOrder,
      SHOP_CONFIG.name,
    );
    const orderEstimate = item
      ? calculateEstimatePaise(
          item.widthFt,
          item.heightFt,
          item.ratePaiseSnapshot,
          submittedOrder.designAndFinishingPaiseSnapshot,
        )
      : null;

    return (
      <main className="mx-auto min-h-screen max-w-xl px-4 py-6">
        <header className="mb-6">
          <p className="text-sm font-semibold text-orange-600">
            {SHOP_CONFIG.name}
          </p>
          <h1 className="text-2xl font-bold text-slate-900">Request saved</h1>
        </header>

        <section className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
          <div className="rounded-xl bg-emerald-50 p-4 text-center">
            <p className="text-xs font-medium uppercase tracking-wide text-emerald-800">
              Request number
            </p>
            <p className="mt-1 text-2xl font-bold text-emerald-950">
              {submittedOrder.id}
            </p>
          </div>

          <dl className="mt-5 space-y-2.5 text-sm">
            <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
              <dt className="text-slate-600">Customer</dt>
              <dd className="text-right font-medium text-slate-900">
                {submittedOrder.customer.name} ({submittedOrder.customer.mobile})
              </dd>
            </div>
            {item && (
              <>
                <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                  <dt className="text-slate-600">Product</dt>
                  <dd className="text-right font-medium text-slate-900">
                    {item.materialName}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                  <dt className="text-slate-600">Size</dt>
                  <dd className="text-right font-medium text-slate-900">
                    {item.widthFt} × {item.heightFt} ft ({orderEstimate?.areaSqFt ?? 0} sq ft)
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                  <dt className="text-slate-600">Wording</dt>
                  <dd className="text-right font-medium text-slate-900">
                    {item.wording}
                  </dd>
                </div>
                {item.attachmentName && (
                  <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                    <dt className="text-slate-600">File name</dt>
                    <dd className="text-right font-medium text-slate-900">
                      {item.attachmentName}
                    </dd>
                  </div>
                )}
              </>
            )}
            <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
              <dt className="text-slate-600">Needed by</dt>
              <dd className="text-right font-medium text-slate-900">
                {submittedOrder.neededBy}
              </dd>
            </div>
            {orderEstimate && (
              <div className="flex justify-between gap-4 pt-1 text-base font-bold text-slate-900">
                <dt>Estimate (before GST)</dt>
                <dd>{formatRupees(orderEstimate.totalPaise)}</dd>
              </div>
            )}
          </dl>

          <div className="mt-6 flex flex-col gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-emerald-600 px-5 py-3 text-base font-semibold text-white shadow-sm hover:bg-emerald-700"
            >
              Send on WhatsApp
            </a>
            <button
              type="button"
              onClick={handleStartAnother}
              className="flex min-h-[44px] w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Make another request
            </button>
          </div>
        </section>

        <p className="mt-5 text-center text-xs text-slate-500">
          Prototype note: Requests are saved on this device only.
        </p>
      </main>
    );
  }

  const previewWidth = validSize ? widthFt : 6;
  const previewHeight = validSize ? heightFt : 3;
  const rawRatio = previewWidth / previewHeight;
  const clampedRatio = Math.min(Math.max(rawRatio, 0.45), 3.5);

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-4 py-6 pb-12">
      <header className="mb-6 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-600 text-sm font-bold text-white">
            GS
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
              {SHOP_CONFIG.name}
            </h1>
            <p className="text-xs text-slate-600 sm:text-sm">
              Choose a product, check your estimate, and send a request.
            </p>
          </div>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {/* Step 1: Product cards */}
        <section
          aria-labelledby="step-product"
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
        >
          <h2 id="step-product" className="text-base font-semibold text-slate-900">
            1. Choose a product
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {materials.map((material) => {
              const isSelected = material.id === selectedMaterial?.id;
              return (
                <button
                  key={material.id}
                  type="button"
                  onClick={() => setSelectedMaterialId(material.id)}
                  aria-pressed={isSelected}
                  className={`flex min-h-[76px] w-full flex-col justify-between rounded-xl border p-3.5 text-left transition-colors ${
                    isSelected
                      ? "border-orange-600 bg-orange-50 ring-2 ring-orange-600/20"
                      : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">
                      {material.name}
                    </span>
                    <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-800">
                      {formatRupees(material.ratePaise)}/sq ft
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    {material.description}
                  </p>
                  {material.ecoFriendly && (
                    <span className="mt-2 inline-block w-fit rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-800">
                      Eco-friendly option
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 2: Customise & Live preview */}
        <section
          aria-labelledby="step-customise"
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
        >
          <h2
            id="step-customise"
            className="text-base font-semibold text-slate-900"
          >
            2. Size, colour & wording
          </h2>

          {/* Preset sizes */}
          <div className="mt-3">
            <p className="text-xs font-medium text-slate-700">Quick sizes</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {SIZE_PRESETS.map((preset) => {
                const active =
                  widthFt === preset.widthFt && heightFt === preset.heightFt;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => handlePresetClick(preset)}
                    className={`min-h-[44px] rounded-lg border px-3.5 text-sm font-medium transition-colors ${
                      active
                        ? "border-orange-600 bg-orange-600 text-white"
                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom size in feet */}
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="width-ft"
                className="block text-sm font-medium text-slate-800"
              >
                Width (ft)
              </label>
              <input
                id="width-ft"
                type="number"
                inputMode="decimal"
                min="0.5"
                max="100"
                step="0.5"
                value={widthInput}
                onChange={(e) => setWidthInput(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-900 focus:border-orange-600 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="height-ft"
                className="block text-sm font-medium text-slate-800"
              >
                Height (ft)
              </label>
              <input
                id="height-ft"
                type="number"
                inputMode="decimal"
                min="0.5"
                max="100"
                step="0.5"
                value={heightInput}
                onChange={(e) => setHeightInput(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-900 focus:border-orange-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Colour swatches */}
          <div className="mt-4">
            <p className="text-sm font-medium text-slate-800">
              Background colour:{" "}
              <span className="font-normal text-slate-600">
                {selectedColourOption.name}
              </span>
            </p>
            <div className="mt-2 flex flex-wrap gap-2.5">
              {COLOUR_OPTIONS.map((option) => {
                const isSelected = option.hex === colour;
                return (
                  <button
                    key={option.hex}
                    type="button"
                    aria-label={`Choose ${option.name}`}
                    aria-pressed={isSelected}
                    onClick={() => setColour(option.hex)}
                    style={{ backgroundColor: option.hex }}
                    className={`h-11 w-11 rounded-full border-2 transition-transform ${
                      isSelected
                        ? "scale-105 border-slate-900 ring-2 ring-orange-500 ring-offset-2"
                        : "border-slate-300"
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Wording */}
          <div className="mt-4">
            <label
              htmlFor="banner-wording"
              className="block text-sm font-medium text-slate-800"
            >
              Wording on banner or sign
            </label>
            <textarea
              id="banner-wording"
              rows={2}
              value={wording}
              onChange={(e) => setWording(e.target.value)}
              placeholder="e.g. Grand Opening — 20% Off This Week"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-orange-600 focus:outline-none"
            />
          </div>

          {/* Proportional Live Preview */}
          <div className="mt-5">
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span className="font-medium text-slate-800">Live preview</span>
              <span>
                {validSize ? `${widthFt} × ${heightFt} ft` : "Enter a valid size"}
              </span>
            </div>
            <div className="mt-2 flex min-h-[160px] items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-100 p-4">
              <div
                style={{
                  backgroundColor: colour,
                  aspectRatio: String(clampedRatio),
                }}
                className={`flex max-h-56 w-full max-w-full flex-col items-center justify-center rounded-lg border border-slate-300/80 p-4 text-center shadow-sm ${selectedColourOption.textClass}`}
              >
                <p className="line-clamp-3 break-words text-base font-bold sm:text-lg">
                  {wording.trim() || "Your wording appears here"}
                </p>
                <p className="mt-1.5 text-[11px] opacity-80">
                  {selectedMaterial?.name} · {previewWidth} × {previewHeight} ft
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Step 3: Estimate before GST */}
        <section
          aria-labelledby="step-estimate"
          className="rounded-2xl border border-orange-200 bg-orange-50/60 p-4 sm:p-5"
        >
          <h2
            id="step-estimate"
            className="text-base font-semibold text-slate-900"
          >
            3. Estimate (before GST)
          </h2>
          <dl className="mt-3 space-y-1.5 text-sm">
            <div className="flex justify-between text-slate-700">
              <dt>
                Material ({estimate.areaSqFt} sq ft ×{" "}
                {formatRupees(selectedMaterial?.ratePaise ?? 0)})
              </dt>
              <dd className="font-medium text-slate-900">
                {formatRupees(estimate.materialCostPaise)}
              </dd>
            </div>
            <div className="flex justify-between text-slate-700">
              <dt>Design & finishing</dt>
              <dd className="font-medium text-slate-900">
                {formatRupees(estimate.extraChargesPaise)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-orange-200 pt-2 text-lg font-bold text-slate-900">
              <dt>Estimated total</dt>
              <dd>{formatRupees(estimate.totalPaise)}</dd>
            </div>
          </dl>
          <p className="mt-1.5 text-xs text-slate-600">
            Estimate before GST. Final price is confirmed by the shop.
          </p>
        </section>

        {/* Step 4: Customer details */}
        <section
          aria-labelledby="step-details"
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
        >
          <h2
            id="step-details"
            className="text-base font-semibold text-slate-900"
          >
            4. Your details
          </h2>

          <div className="mt-3 space-y-4">
            <div>
              <label
                htmlFor="customer-name"
                className="block text-sm font-medium text-slate-800"
              >
                Your name
              </label>
              <input
                id="customer-name"
                type="text"
                autoComplete="name"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Ravi Kumar"
                className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-orange-600 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="customer-mobile"
                className="block text-sm font-medium text-slate-800"
              >
                10-digit mobile number
              </label>
              <input
                id="customer-mobile"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                autoComplete="tel-national"
                required
                value={customerMobile}
                onChange={(e) =>
                  setCustomerMobile(e.target.value.replace(/\D/g, "").slice(0, 10))
                }
                placeholder="9876543210"
                className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-orange-600 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="needed-by"
                className="block text-sm font-medium text-slate-800"
              >
                Needed by date
              </label>
              <input
                id="needed-by"
                type="date"
                required
                value={neededBy}
                onChange={(e) => setNeededBy(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-900 focus:border-orange-600 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="optional-file"
                className="block text-sm font-medium text-slate-800"
              >
                Artwork file (optional)
              </label>
              <input
                id="optional-file"
                type="file"
                onChange={handleFileChange}
                className="mt-1 block min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-slate-800"
              />
              <p className="mt-1 text-xs text-slate-500">
                File name only — files are not uploaded in this prototype.
              </p>
              {attachmentName && (
                <div className="mt-2 flex items-center justify-between rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-700">
                  <span className="truncate">Selected: {attachmentName}</span>
                  <button
                    type="button"
                    onClick={() => setAttachmentName("")}
                    className="ml-2 font-medium text-red-700 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700"
            >
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            className="mt-5 flex min-h-[48px] w-full items-center justify-center rounded-xl bg-orange-600 px-5 py-3 text-base font-semibold text-white shadow-sm hover:bg-orange-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
          >
            Send request
          </button>
        </section>
      </form>

      <p className="mt-6 text-center text-xs text-slate-500">
        Prototype note: Data is saved on this device only.
      </p>
    </main>
  );
}
