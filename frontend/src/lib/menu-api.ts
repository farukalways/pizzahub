export interface MenuSizeOption {
  label: string;
  price: number;
}

export interface MenuAddonOption {
  name: string;
  price: number;
}

export interface PublicMenuItem {
  _id: string;
  vendorId: string;
  vendorName?: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  name: string;
  slug?: string;
  description: string;
  imageUrl: string;
  images?: string[];
  price: number;
  basePrice?: number;
  location?: {
    area?: string;
    city?: string;
  };
  sizes?: MenuSizeOption[];
  addons?: MenuAddonOption[];
  isSpicy?: boolean;
  isVegetarian?: boolean;
  isAvailable?: boolean;
  isPublished?: boolean;
  isDeleted?: boolean;
  approvalStatus?: "pending" | "approved" | "rejected";
  status?: string;
  rating?: {
    average: number;
    totalReviews: number;
  };
}

export interface PublicCategory {
  _id: string;
  name: string;
  slug: string;
  imageUrl?: string;
  isActive?: boolean;
}

export interface ActiveSessionUser {
  id: string;
  name?: string;
  email?: string;
  role?: "customer" | "vendor" | "admin" | string;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL;
// const API_BASE = "https://pizzahub-avfg.vercel.app";

export async function fetchPublicMenuItems(): Promise<PublicMenuItem[]> {
  const res = await fetch(`${API_BASE}/api/v1/menu-item`, {
    cache: "no-store",
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json?.message || "Failed to load menu items");
  }
  return Array.isArray(json.data) ? json.data : [];
}

export async function fetchPublicMenuItemById(
  id: string,
): Promise<PublicMenuItem> {
  const res = await fetch(
    `${API_BASE}/api/v1/menu-item/${encodeURIComponent(id)}`,
    {
      cache: "no-store",
    },
  );
  const json = await res.json();
  if (!res.ok) {
    const err = new Error(json?.message || "Menu item not found") as Error & {
      status?: number;
    };
    err.status = res.status;
    throw err;
  }
  return json.data;
}

export async function fetchPublicCategories(): Promise<PublicCategory[]> {
  const res = await fetch(`${API_BASE}/api/v1/categories`, {
    cache: "no-store",
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json?.message || "Failed to load categories");
  }
  return Array.isArray(json.data) ? json.data : [];
}

export async function fetchCurrentSessionUser(): Promise<ActiveSessionUser | null> {
  try {
    const res = await fetch(`${API_BASE}/api/auth/get-session`, {
      credentials: "include",
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.user ?? null;
  } catch {
    return null;
  }
}

export function formatLocationLabel(item: PublicMenuItem): string {
  const area = item.location?.area?.trim();
  const city = item.location?.city?.trim();
  if (area && city) return `${area}, ${city}`;
  return area || city || "Location not specified";
}

export function isItemOrderable(item: PublicMenuItem): boolean {
  const isApproved =
    item.approvalStatus === "approved" || item.status === "approved";
  const isActive =
    item.isPublished !== false &&
    item.isAvailable !== false &&
    item.isDeleted !== true;
  return Boolean(isApproved && isActive);
}
