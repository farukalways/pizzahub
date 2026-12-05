// Public (customer-facing) menu types. Same shape as your existing FoodItem,
// plus a few optional fields the requirements need (description, images, approvalStatus, available).
export type VendorInfo = {
  id: string;
  name: string;
  location: string;
  cuisines?: string[];
  rating?: number;
  reviewCount?: number;
  deliveryTime?: string;
  minOrder?: number;
  plan?: "free" | "premium"; // premium → badge + featured placement
};

export type FoodItem = {
  id: string;
  name: string;
  vendorId: string;
  vendorName: string;
  categoryId: string;
  image: string;
  images?: string[]; // NEW: gallery. Falls back to [image]
  description?: string; // NEW
  price: number;
  originalPrice?: number;
  rating?: number;
  reviewCount?: number;
  deliveryTime?: string;
  badge?: string;
  location: string;
  vendorInfo: VendorInfo;
  approvalStatus?: "pending" | "approved" | "rejected"; // NEW
  available?: boolean; // NEW: vendor-controlled availability
};

export type FoodBadge = "Best Seller" | "Hot" | "New" | "Combo" | "Top Rated";
