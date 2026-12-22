import { authClient } from "./auth-client";

export type OrderStatus = "pending" | "accepted" | "rejected" | "cancelled";

export interface CustomerOrder {
  _id: string;
  userId?: string;
  customerId?: string;
  menuItemId: string;
  itemName: string;
  itemImage?: string;
  vendorId: string;
  vendorName?: string;
  vendorAddress?: string;
  sizeLabel?: string;
  addons?: { name: string; price: number }[];
  quantity: number;
  totalPrice: number;
  deliveryDate: string;
  deliveryAddress: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface SessionUser {
  id: string;
  name?: string;
  email?: string;
  role?: string;
}

export interface CreateOrderPayload {
  menuItemId: string;
  quantity: number;
  sizeIndex?: number;
  addonNames?: string[];
  deliveryDate: string;
  deliveryAddress: string;
  specialInstructions?: string;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

async function parseJsonSafe(res: Response, fallbackMsg: string) {
  const contentType = res.headers.get("content-type") || "";
  const text = await res.text();
  if (!contentType.includes("application/json")) {
    throw new Error(`${fallbackMsg} (Status ${res.status})`);
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`${fallbackMsg} (Invalid JSON)`);
  }
}

export async function fetchCustomerSession(): Promise<SessionUser | null> {
  try {
    const res = await fetch(`${API_BASE}/api/auth/get-session`, {
      credentials: "include",
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = await parseJsonSafe(res, "Session check failed");
    return data?.user ?? null;
  } catch {
    return null;
  }
}

// export async function fetchMyOrders(userId: string): Promise<CustomerOrder[]> {
//   const res = await fetch(`${API_BASE}/api/v1/orders/my`, {
//     credentials: "include",
//     cache: "no-store",
//   });
//   const json = await parseJsonSafe(res, "Failed to load orders");
//   if (!res.ok) {
//     throw new Error(json?.message || "Failed to load orders");
//   }
//   return Array.isArray(json.data) ? json.data : [];
// }

export async function fetchMyOrders(): Promise<CustomerOrder[]> {
  // const user = await fetchCustomerSession();
  // if (!user) {
  //   throw new Error("User not authenticated");
  // }

  const { data } = await authClient.getSession(); // not a hook, safe here
  if (!data) return [];

  console.log("User ID:", data.user?.id);

  const res = await fetch(`${API_BASE}/api/v1/orders/my`, {
    headers: {
      authorization: `Bearer ${data.user?.id}`,
    },
    cache: "no-store",
  });
  const json = await parseJsonSafe(res, "Failed to load orders");
  if (!res.ok) {
    throw new Error(json?.message || "Failed to load orders");
  }
  return Array.isArray(json.data) ? json.data : [];
}

export async function cancelCustomerOrder(
  orderId: string,
): Promise<CustomerOrder> {
  const res = await fetch(
    `${API_BASE}/api/v1/orders/${encodeURIComponent(orderId)}/cancel`,
    {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    },
  );
  const json = await parseJsonSafe(res, "Failed to cancel order");
  if (!res.ok) {
    throw new Error(json?.message || "Could not cancel order");
  }
  return json.data;
}

export function formatDateTime(value?: string): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDateOnly(value?: string): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export async function createCustomerOrderRequest(
  payload: CreateOrderPayload,
): Promise<CustomerOrder> {
  const user = await fetchCustomerSession();
  if (!user) {
    throw new Error("User not authenticated");
  }
  // console.log("User ID:", user.id);
  const res = await fetch(`${API_BASE}/api/v1/orders`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      authorization: `Bearer ${user.id}`,
    },
    body: JSON.stringify(payload),
  });
  const json = await parseJsonSafe(res, "Failed to place order");
  if (!res.ok) {
    throw new Error(json?.message || "Could not place order");
  }
  return json.data;
}
