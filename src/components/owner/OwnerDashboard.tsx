"use client";

import Link from "next/link";
import { useState } from "react";
import { ResetDataButton } from "@/components/ResetDataButton";
import { useShopSnapshot } from "@/components/useShopSnapshot";
import { MoneyTab } from "@/components/owner/MoneyTab";
import { OrdersTab } from "@/components/owner/OrdersTab";
import { RatesTab } from "@/components/owner/RatesTab";
import { StockTab } from "@/components/owner/StockTab";
import { TodayTab } from "@/components/owner/TodayTab";
import { SHOP_CONFIG } from "@/config/shop";

type OwnerTab = "today" | "orders" | "stock" | "money" | "rates";

const OWNER_TABS: readonly { id: OwnerTab; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "orders", label: "Orders" },
  { id: "stock", label: "Stock" },
  { id: "money", label: "Money" },
  { id: "rates", label: "Rates" },
];

export function OwnerDashboard() {
  const [activeTab, setActiveTab] = useState<OwnerTab>("today");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [resetCount, setResetCount] = useState<number>(0);
  const snapshot = useShopSnapshot();

  function refresh() {
    // Store notifications update snapshot automatically via useShopSnapshot
  }

  function handleSelectOrderFromToday(orderId: string) {
    setSelectedOrderId(orderId);
    setActiveTab("orders");
  }

  function handleResetComplete() {
    setSelectedOrderId(null);
    setResetCount((count) => count + 1);
  }

  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      {/* Desktop side menu */}
      <aside className="hidden md:flex md:w-64 md:shrink-0 md:flex-col md:justify-between md:border-r md:border-slate-200 md:bg-white md:p-5">
        <div>
          <div className="flex items-center gap-3 pb-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-sm font-bold text-white">
              GS
            </div>
            <div>
              <p className="text-base font-bold text-slate-900">
                {SHOP_CONFIG.name}
              </p>
              <p className="text-xs text-slate-500">Owner view</p>
            </div>
          </div>

          <nav aria-label="Owner sections" className="space-y-1">
            {OWNER_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (tab.id !== "orders") {
                      setSelectedOrderId(null);
                    }
                  }}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-[44px] w-full items-center rounded-xl px-3.5 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-orange-50 text-orange-700"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t border-slate-200 pt-4">
          <p className="text-xs leading-relaxed text-slate-500">
            Data is saved on this device only.
          </p>
          <ResetDataButton onReset={handleResetComplete} className="w-full" />
          <Link
            href="/"
            className="flex min-h-[44px] w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Switch view
          </Link>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile header */}
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="text-base font-bold text-slate-900">
                {SHOP_CONFIG.name} — Owner
              </h1>
              <p className="text-[11px] text-slate-500">
                Data saved on this device only
              </p>
            </div>
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Switch
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-5 pb-28 md:px-8 md:py-8 md:pb-10">
          {!snapshot ? (
            <p className="text-sm text-slate-600">Loading shop data…</p>
          ) : (
            <>
              {activeTab === "today" && (
                <TodayTab
                  snapshot={snapshot}
                  onSelectOrder={handleSelectOrderFromToday}
                  onGoToStock={() => setActiveTab("stock")}
                />
              )}
              {activeTab === "orders" && (
                <OrdersTab
                  orders={snapshot.orders}
                  selectedOrderId={selectedOrderId}
                  onSelectOrder={setSelectedOrderId}
                  onDataChange={refresh}
                />
              )}
              {activeTab === "stock" && (
                <StockTab
                  materials={snapshot.materials}
                  onDataChange={refresh}
                />
              )}
              {activeTab === "money" && (
                <MoneyTab
                  orders={snapshot.orders}
                  expenses={snapshot.expenses}
                  onDataChange={refresh}
                />
              )}
              {activeTab === "rates" && (
                <RatesTab
                  key={resetCount}
                  materials={snapshot.materials}
                  extraCharges={snapshot.extraCharges}
                  onDataChange={refresh}
                />
              )}

              {/* Mobile Reset sample data footer */}
              <div className="mt-8 border-t border-slate-200 pt-5 text-center md:hidden">
                <ResetDataButton onReset={handleResetComplete} />
              </div>
            </>
          )}
        </main>
      </div>

      {/* Mobile bottom tabs */}
      <nav
        aria-label="Owner tabs"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white md:hidden"
      >
        <div className="grid grid-cols-5">
          {OWNER_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id !== "orders") {
                    setSelectedOrderId(null);
                  }
                }}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[52px] flex-col items-center justify-center px-1 text-xs font-semibold transition-colors ${
                  active
                    ? "border-t-2 border-orange-600 text-orange-700"
                    : "border-t-2 border-transparent text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
