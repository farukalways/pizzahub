/**
 * The ONLY place where vendor components get their data.
 *
 *  NEXT_PUBLIC_USE_MOCK=true   → fake data (src/services/vendorMock.ts)
 *  NEXT_PUBLIC_USE_MOCK=false  → real Express API
 */
import { api } from "@/lib/api";
import type {
  MenuItem,
  MenuItemInput,
  Subscription,
  VendorOrder,
  VendorOverview,
} from "@/types/vendor";
import * as mock from "../data/vendorMock";

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

export async function getVendorOverview(): Promise<VendorOverview> {
  if (USE_MOCK) return mock.getOverview();
  return api<VendorOverview>("/api/vendor/overview");
}

export async function getMyItems(): Promise<MenuItem[]> {
  if (USE_MOCK) return mock.getMyItems();
  return (await api<{ items: MenuItem[] }>("/api/vendor/menu-items")).items;
}

export async function createMenuItem(input: MenuItemInput): Promise<MenuItem> {
  if (USE_MOCK) return mock.createMenuItem(input);
  return (
    await api<{ item: MenuItem }>("/api/vendor/menu-items", {
      method: "POST",
      body: JSON.stringify(input),
    })
  ).item;
}

export async function updateMenuItem(
  id: string,
  input: MenuItemInput,
): Promise<MenuItem> {
  if (USE_MOCK) return mock.updateMenuItem(id, input);
  return (
    await api<{ item: MenuItem }>(`/api/vendor/menu-items/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    })
  ).item;
}

export async function deleteMenuItem(id: string): Promise<void> {
  if (USE_MOCK) return mock.deleteMenuItem(id);
  await api(`/api/vendor/menu-items/${id}`, { method: "DELETE" });
}

export async function setItemAvailability(
  id: string,
  available: boolean,
): Promise<void> {
  if (USE_MOCK) return mock.setItemAvailability(id, available);
  await api(`/api/vendor/menu-items/${id}/availability`, {
    method: "PATCH",
    body: JSON.stringify({ available }),
  });
}

export async function getVendorOrders(): Promise<VendorOrder[]> {
  if (USE_MOCK) return mock.getOrders();
  return (await api<{ orders: VendorOrder[] }>("/api/vendor/orders")).orders;
}

export async function updateOrderStatus(
  id: string,
  status: "accepted" | "rejected",
): Promise<void> {
  if (USE_MOCK) return mock.updateOrderStatus(id, status);
  await api(`/api/vendor/orders/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export async function getSubscription(): Promise<Subscription> {
  if (USE_MOCK) return mock.getSubscription();
  return (await api<{ subscription: Subscription }>("/api/vendor/subscription"))
    .subscription;
}

/** Real API: backend creates a Stripe Checkout Session and returns { url }. Premium is activated by the webhook, not here. */
export async function createCheckoutSession(): Promise<{ url?: string }> {
  if (USE_MOCK) return mock.createCheckoutSession();
  return api<{ url: string }>("/api/vendor/subscription/checkout", {
    method: "POST",
  });
}
