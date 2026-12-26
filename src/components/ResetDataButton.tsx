"use client";

import { useState } from "react";
import { getShopRepository } from "@/data";

interface ResetDataButtonProps {
  onReset?: () => void;
  className?: string;
}

export function ResetDataButton({
  onReset,
  className = "",
}: ResetDataButtonProps) {
  const [confirming, setConfirming] = useState(false);
  const [doneMessage, setDoneMessage] = useState(false);

  function handleConfirm() {
    getShopRepository().resetSampleData();
    setConfirming(false);
    setDoneMessage(true);
    onReset?.();
    window.setTimeout(() => setDoneMessage(false), 2500);
  }

  if (confirming) {
    return (
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={handleConfirm}
          className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-red-600 px-3.5 text-sm font-semibold text-white hover:bg-red-700"
        >
          Confirm reset
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className={`inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-100 ${className}`}
      >
        Reset sample data
      </button>
      {doneMessage && (
        <p role="status" className="text-xs font-medium text-emerald-700">
          Sample data restored.
        </p>
      )}
    </div>
  );
}
