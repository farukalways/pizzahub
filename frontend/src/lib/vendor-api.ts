const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const FREE_PLAN_LIMIT = 3;

export type ApprovalStatus = "pending" | "approved" | "rejected";

export interface PriceOption {
  label: string;
  price: number;
}

export interface Addon {
  name: string;
  price: number;
}

export interface MenuItemLocation {
  area?: string;
  city?: string;
}

export interface MenuItem {
  _id: string;
  vendorId: string;
  vendorName: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  price: number;
  basePrice?: number;
  location?: MenuItemLocation;
  sizes: PriceOption[];
  isSpicy: boolean;
  isVegetarian: boolean;
  addons: Addon[];
  totalSold: number;
  isAvailable: boolean;
  isPublished: boolean;
  isDeleted: boolean;
  status?: ApprovalStatus;
  rating: { average: number; totalReviews: number };
  createdAt: string;
  updatedAt: string;
}

export type MenuItemInput = Pick<
  MenuItem,
  | "categoryId"
  | "categoryName"
  | "categorySlug"
  | "name"
  | "description"
  | "imageUrl"
  | "price"
  | "sizes"
  | "addons"
  | "isSpicy"
  | "isVegetarian"
  | "isAvailable"
>;

export interface Category {
  _id: string;
  name: string;
  slug: string;
}

export interface VendorOverview {
  totalMenuItems: number;
  activeMenuItems: number;
  pendingOrders: number;
  acceptedOrders: number;
  subscriptionPlan: string; // "free" | "premium"
}

import { authClient } from "./auth-client";

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { data } = await authClient.getSession();
  if (!data) throw new Error("User not authenticated");

  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: "include",
    cache: "no-store",
    headers: {
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      authorization: `Bearer ${data.user?.id}`,
    },
  });

  const json = await res.json().catch(() => null);

  if (!res.ok || json?.success === false) {
    throw new Error(json?.message ?? `Request failed (${res.status})`);
  }

  // { success, data } অথবা সরাসরি ডাটা, দুটোই কাজ করবে
  return (json?.data ?? json) as T;
}

export const vendorApi = {
  getOverview: () => request<VendorOverview>("/api/v1/vendor/overview"),
  getMenuItems: () => request<MenuItem[]>("/api/v1/vendor/menu-items"),
  createMenuItem: (body: MenuItemInput) =>
    request<MenuItem>("/api/v1/vendor/menu-items", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  updateMenuItem: (id: string, body: Partial<MenuItemInput>) =>
    request<MenuItem>(`/api/v1/vendor/menu-items/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  deleteMenuItem: (id: string) =>
    request<unknown>(`/api/v1/vendor/menu-items/${id}`, { method: "DELETE" }),
  // আপনার category রাউট আলাদা হলে শুধু এই path বদলান
  getCategories: () => request<Category[]>("/api/v1/categories"),
};

export const getStatus = (item: MenuItem): ApprovalStatus =>
  item.status ?? (item.isPublished ? "approved" : "pending");

export const isActive = (item: MenuItem) =>
  item.isAvailable && !item.isDeleted && getStatus(item) !== "rejected";

export const isPremium = (plan?: string) => plan?.toLowerCase() === "premium";

export async function uploadToImgBB(file: File): Promise<string> {
  const key = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!key) throw new Error("NEXT_PUBLIC_IMGBB_API_KEY সেট করা নেই");

  const form = new FormData();
  form.append("image", file);

  const res = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, {
    method: "POST",
    body: form,
  });
  const json = await res.json().catch(() => null);

  if (!res.ok || !json?.success) throw new Error("Image upload failed");
  return json.data.url as string;
}
