import { authClient } from "./auth-client";

const API_BASE = process.env.NEXT_PUBLIC_API_URL;

async function adminFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const { data: session } = await authClient.getSession();
  if (!session) throw new Error("User not authenticated");

  const res = await fetch(`${API_BASE}/api/v1/admin${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      authorization: `Bearer ${session.user?.id}`,
      ...(init?.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data as T;
}

export interface OverviewStats {
  totalUsers: number;
  totalVendors: number;
  totalCustomers: number;
  totalMenuItems: number;
  pendingMenuItems: number;
  totalTransactions: number;
}

export interface AdminUser {
  _id: string;
  id?: string;
  name: string;
  email: string;
  role: "customer" | "vendor" | "admin" | string;
  phone?: string;
  status?: string;
  isBlocked?: boolean;
  createdAt?: string;
}

export interface AdminMenuItem {
  _id: string;
  name?: string;
  title?: string;
  basePrice?: number;
  price?: number;
  categoryName?: string;
  category?: string;
  imageUrl?: string;
  vendorName?: string;
  approvalStatus: "pending" | "approved" | "rejected" | string;
  isPublished?: boolean;
  isAvailable?: boolean;
  isDeleted?: boolean;
  vendor?: {
    name?: string;
    email?: string;
  };
  createdAt?: string;
}

export interface AdminTransaction {
  _id: string;
  subscriptionPlan: string;
  amount: number;
  paymentStatus: "paid" | "failed" | "pending" | string;
  transactionDate: string;
  vendor?: {
    name?: string;
    email?: string;
  };
}

export const adminApi = {
  getOverview: () => adminFetch<OverviewStats>("/overview"),

  getUsers: (params: { search?: string; role?: string }) => {
    const qs = new URLSearchParams();
    if (params.search) qs.set("search", params.search);
    if (params.role) qs.set("role", params.role);
    const query = qs.toString();
    return adminFetch<AdminUser[]>(`/users${query ? `?${query}` : ""}`);
  },

  setUserBlocked: (id: string, isBlocked: boolean) =>
    adminFetch<AdminUser>(`/users/${id}/block`, {
      method: "PATCH",
      body: JSON.stringify({ isBlocked }),
    }),

  getMenuItems: (params: { search?: string; status?: string }) => {
    const qs = new URLSearchParams();
    if (params.search) qs.set("search", params.search);
    if (params.status) qs.set("status", params.status);
    const query = qs.toString();
    return adminFetch<AdminMenuItem[]>(
      `/menu-items${query ? `?${query}` : ""}`,
    );
  },

  reviewMenuItem: (id: string, approvalStatus: "approved" | "rejected") =>
    adminFetch<AdminMenuItem>(`/menu-items/${id}/review`, {
      method: "PATCH",
      body: JSON.stringify({ approvalStatus }),
    }),

  setMenuItemStatus: (id: string, isActive: boolean) =>
    adminFetch<AdminMenuItem>(`/menu-items/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    }),

  deleteMenuItem: (id: string) =>
    adminFetch<{ message: string }>(`/menu-items/${id}`, {
      method: "DELETE",
    }),

  getTransactions: () => adminFetch<AdminTransaction[]>("/transactions"),
};
