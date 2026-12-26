import Link from "next/link";
import { ResetDataButton } from "@/components/ResetDataButton";
import { SHOP_CONFIG } from "@/config/shop";

export default function EntryPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <header className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-orange-600 text-lg font-bold text-white">
            GS
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {SHOP_CONFIG.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{SHOP_CONFIG.tagline}</p>
        </header>

        <nav aria-label="Choose view" className="mt-8 flex flex-col gap-3">
          <Link
            href="/shop"
            className="flex min-h-[56px] w-full flex-col items-center justify-center rounded-xl bg-orange-600 px-5 py-3.5 text-center text-white shadow-sm transition-colors hover:bg-orange-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
          >
            <span className="text-base font-semibold">I&apos;m a customer</span>
            <span className="mt-0.5 text-xs text-orange-100">
              Choose a product, see an estimate, send a request
            </span>
          </Link>

          <Link
            href="/owner"
            className="flex min-h-[56px] w-full flex-col items-center justify-center rounded-xl border border-slate-300 bg-slate-900 px-5 py-3.5 text-center text-white shadow-sm transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            <span className="text-base font-semibold">I&apos;m the owner</span>
            <span className="mt-0.5 text-xs text-slate-300">
              See jobs, balances, stock, and rates
            </span>
          </Link>
        </nav>

        <div className="mt-6 space-y-2 border-t border-slate-200 pt-4 text-center text-xs leading-relaxed text-slate-600">
          <p>
            This is a demo switch, not a login. No passwords are needed.
          </p>
          <p>
            Data is saved on this device only. A request made on a
            customer&apos;s phone does not reach the owner&apos;s phone.
          </p>
        </div>

        <div className="mt-4 flex justify-center">
          <ResetDataButton />
        </div>
      </div>
    </main>
  );
}
