"use client";

import { useSyncExternalStore } from "react";
import { getShopRepository } from "@/data";
import type { ShopSnapshot } from "@/domain";

function subscribe(listener: () => void): () => void {
  return getShopRepository().subscribe(listener);
}

function getClientSnapshot(): ShopSnapshot {
  return getShopRepository().getSnapshot();
}

function getServerSnapshot(): ShopSnapshot | null {
  return null;
}

export function useShopSnapshot(): ShopSnapshot | null {
  return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}
