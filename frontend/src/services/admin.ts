/**
 * The ONLY place where admin components get their data.
 *
 *  NEXT_PUBLIC_USE_MOCK=true   → fake data (src/services/adminMock.ts)
 *  NEXT_PUBLIC_USE_MOCK=false  → real Express API
 *
 * Note: there is intentionally NO function that edits a transaction.
 */
import { api } from "@/lib/api";
import type {
  AdminMenuItem,
  AdminOverview,
  AdminUser,
  ReviewStatus,
  Transaction,
} from "@/types/admin";
import * as mock from "./adminMock";

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

/** Builds "?a=1&b=2", skipping empty values and "all". */
const qs = (params: Record<string, string | undefined>) => {
  const p = new URLSearchParams();
  Object.entries(params).forEach(
    ([k, v]) => v && v !== "all" && p.set(k, v.trim()),
  );
  const s = p.toString();
  return s ? `?${s}` : "";
};

export async function getAdminOverview(): Promise<AdminOverview> {
  if (USE_MOCK) return mock.getOverview();
  return api<AdminOverview>("/api/admin/overview");
}

export async function getUsers(
  f: { search?: string; role?: string } = {},
): Promise<AdminUser[]> {
  if (USE_MOCK) return mock.getUsers(f);
  return (await api<{ users: AdminUser[] }>(`/api/admin/users${qs(f)}`)).users;
}

export async function setUserBlocked(
  id: string,
  blocked: boolean,
): Promise<void> {
  if (USE_MOCK) return mock.setUserBlocked(id, blocked);
  await api(`/api/admin/users/${id}/block`, {
    method: "PATCH",
    body: JSON.stringify({ blocked }),
  });
}

export async function getAdminMenuItems(
  f: { search?: string; status?: string; category?: string } = {},
): Promise<AdminMenuItem[]> {
  if (USE_MOCK) return mock.getMenuItems(f);
  return (
    await api<{ items: AdminMenuItem[] }>(`/api/admin/menu-items${qs(f)}`)
  ).items;
}

export async function setItemStatus(
  id: string,
  status: ReviewStatus,
): Promise<void> {
  if (USE_MOCK) return mock.setItemStatus(id, status);
  await api(`/api/admin/menu-items/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export async function deleteMenuItem(id: string): Promise<void> {
  if (USE_MOCK) return mock.deleteItem(id);
  await api(`/api/admin/menu-items/${id}`, { method: "DELETE" });
}

export async function getTransactions(
  f: { status?: string } = {},
): Promise<Transaction[]> {
  if (USE_MOCK) return mock.getTransactions(f);
  return (
    await api<{ transactions: Transaction[] }>(
      `/api/admin/transactions${qs(f)}`,
    )
  ).transactions;
}
