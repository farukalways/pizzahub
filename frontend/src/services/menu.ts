/**
 * The ONLY place where the public Browse Menu / Item Details pages get their data.
 *
 *  NEXT_PUBLIC_USE_MOCK=true   → fake data (src/services/menuMock.ts)
 *  NEXT_PUBLIC_USE_MOCK=false  → real Express API
 *
 * The API must return items already in the FoodItem shape (see types/menu.ts), i.e. `id` (not `_id`).
 */
import { api } from "@/lib/api";
import type { FoodItem } from "@/types/menu";
import * as mock from "./menuMock";

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

/** Public list: the server returns ONLY approved + available items. */
export async function getPublicMenu(): Promise<FoodItem[]> {
  if (USE_MOCK) return mock.getPublicMenu();
  return (await api<{ items: FoodItem[] }>("/api/menu")).items;
}

/** One item. Server returns 404 { error } for invalid ids and for items that are pending / rejected. */
export async function getMenuItem(id: string): Promise<FoodItem> {
  if (USE_MOCK) return mock.getMenuItem(id);
  return (await api<{ item: FoodItem }>(`/api/menu/${encodeURIComponent(id)}`))
    .item;
}
