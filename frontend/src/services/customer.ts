/**
 * The ONLY place where customer components get their data.
 *
 *  NEXT_PUBLIC_USE_MOCK=true   → fake data (src/services/mock/customerMock.ts)
 *  NEXT_PUBLIC_USE_MOCK=false  → real Express API
 *
 * When the backend is ready: set the env to false (or delete the mock imports below).
 */
import { api } from "@/lib/api";
import type { Order } from "@/types/order";
import * as mock from "./customerMock";

export const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

export type Overview = {
  total: number;
  pending: number;
  accepted: number;
  rejected: number;
};
export type Profile = {
  name: string;
  email: string;
  image: string;
  phone: string;
  address: string;
  role: string;
};
export type NewOrder = {
  menuItemId: string;
  deliveryDate: string;
  deliveryAddress: string;
  message: string;
};
export type ProfileUpdate = {
  name: string;
  image: string;
  phone: string;
  address: string;
};

export async function getOverview(): Promise<Overview> {
  if (USE_MOCK) return mock.getOverview();
  return api<Overview>("/api/customer/overview");
}

export async function getOrders(): Promise<Order[]> {
  if (USE_MOCK) return mock.getOrders();
  return (await api<{ orders: Order[] }>("/api/customer/orders")).orders;
}

export async function cancelOrder(id: string): Promise<void> {
  if (USE_MOCK) return mock.cancelOrder(id);
  await api(`/api/customer/orders/${id}/cancel`, { method: "PATCH" });
}

export async function createOrder(input: NewOrder): Promise<void> {
  if (USE_MOCK) return mock.createOrder(input);
  await api("/api/orders", { method: "POST", body: JSON.stringify(input) });
}

export async function getProfile(): Promise<Profile> {
  if (USE_MOCK) return mock.getProfile();
  return (await api<{ profile: Profile }>("/api/profile")).profile;
}

export async function updateProfile(input: ProfileUpdate): Promise<void> {
  if (USE_MOCK) return mock.updateProfile(input);
  await api("/api/profile", { method: "PATCH", body: JSON.stringify(input) });
}

/** Uploads an image to ImgBB and returns its URL. */
export async function uploadImage(file: File): Promise<string> {
  if (USE_MOCK) return mock.uploadImage(file);
  const body = new FormData();
  body.append("image", file);
  const res = await fetch(
    `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_API_KEY}`,
    {
      method: "POST",
      body,
    },
  );
  const json = await res.json();
  if (!res.ok || !json?.data?.url)
    throw new Error("Image upload failed. Please try another image.");
  return json.data.url as string;
}
