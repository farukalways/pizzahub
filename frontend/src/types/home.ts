import type { ApprovalStatus, Plan } from "./vendor";

export type CategoryIconKey =
  | "biryani"
  | "burger"
  | "pizza"
  | "snacks"
  | "dessert"
  | "drinks";

export interface Category {
  id: string;
  name: string;
  iconKey: CategoryIconKey;
  tagline: string;
}

export type OfferIconKey = "percent" | "truck";

export interface Offer {
  id: string;
  title: string;
  description: string;
  code?: string;
  iconKey: OfferIconKey;
  tone: "primary" | "dark";
  terms: string[];
}

export type FoodBadge = "Best Seller" | "Hot" | "New" | "Combo" | "Top Rated";

export interface VendorSummary {
  id: string;
  name: string;
  location: string;
  cuisines: string[];
  rating: number;
  reviewCount: number;
  deliveryTime: string;
  minOrder: number; // BDT
  plan: Plan; // NEW: "premium" → Premium badge + featured placement
}

export interface FoodItem {
  id: string;
  name: string;
  vendorId: string;
  vendorName: string;
  categoryId: string;
  image: string; // main / cover image
  images?: string[]; // NEW: gallery on the details page (falls back to [image])
  description: string; // NEW
  price: number; // BDT
  originalPrice?: number; // BDT
  rating: number;
  reviewCount: number;
  location: string;
  deliveryTime: string;
  badge?: FoodBadge;
  vendorInfo: VendorSummary;
  approvalStatus: ApprovalStatus; // NEW: only "approved" items are public
  available: boolean; // NEW: vendor-controlled; only active items are orderable
}

export interface Vendor {
  id: string;
  name: string;
  cuisines: string[];
  rating: number;
  reviewCount: number;
  deliveryTime: string;
  image: string;
  minOrder: number; // BDT
}

export interface Review {
  id: string;
  customerName: string;
  avatarUrl?: string;
  rating: number;
  text: string;
  orderedItem: string;
  vendorName: string;
  timeAgo: string;
}

export interface CartLine {
  item: FoodItem;
  quantity: number;
}
