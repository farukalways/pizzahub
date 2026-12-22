import { authClient } from "./auth-client";

export type OrderStatus = "pending" | "accepted" | "rejected" | "cancelled";

export interface VendorCustomerOrder {
  _id: string;
  userId?: string;
  customerId?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  menuItemId: string;
  itemName: string;
  itemImage?: string;
  vendorId: string;
  vendorName?: string;
  sizeLabel?: string;
  addons?: { name: string; price: number }[];
  quantity: number;
  totalPrice: number;
  deliveryDate: string;
  deliveryAddress: string;
  specialInstructions?: string;
  message?: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt?: string;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");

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

export async function fetchVendorCustomerOrders(): Promise<
  VendorCustomerOrder[]
> {
  const { data } = await authClient.getSession();
  if (!data) return [];

  const res = await fetch(`${API_BASE}/api/v1/orders/vendor`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      authorization: `Bearer ${data.user?.id}`,
    },
    cache: "no-store",
  });
  const json = await parseJsonSafe(res, "Failed to load customer orders");
  if (!res.ok) {
    throw new Error(json?.message || "Failed to load customer orders");
  }
  return Array.isArray(json.data) ? json.data : [];
}

export async function updateVendorOrderStatus(
  orderId: string,
  status: "accepted" | "rejected",
): Promise<VendorCustomerOrder> {
  const { data } = await authClient.getSession();
  if (!data) throw new Error("User not authenticated");

  const endpoint = status === "accepted" ? "accept" : "reject";
  const res = await fetch(
    `${API_BASE}/api/v1/orders/${encodeURIComponent(orderId)}/${endpoint}`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        authorization: `Bearer ${data.user?.id}`,
      },
    },
  );
  const json = await parseJsonSafe(
    res,
    `Failed to ${status === "accepted" ? "accept" : "reject"} order`,
  );
  if (!res.ok) {
    throw new Error(json?.message || "Could not update order status");
  }
  return json.data;
}

export function formatOrderDate(value?: string): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
