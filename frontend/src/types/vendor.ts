import type { Order } from "./order";

export const CATEGORIES = [
  "Pizza",
  "Burger",
  "Biryani",
  "Chinese",
  "Dessert",
  "Drinks",
  "Other",
] as const;
export const FREE_PLAN_LIMIT = 3;

export type ApprovalStatus = "pending" | "approved" | "rejected";
export type Plan = "free" | "premium";

export type MenuItem = {
  _id: string;
  vendorId: string;
  name: string;
  category: string;
  description: string;
  price: number;
  location: string; // area / city
  image: string; // ImgBB URL
  approvalStatus: ApprovalStatus; // default "pending" until an admin approves
  available: boolean; // vendor-controlled availability
  createdAt: string;
};

export type MenuItemInput = Pick<
  MenuItem,
  "name" | "category" | "description" | "price" | "location" | "image"
>;

export type VendorOrder = Order & {
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
};

export type Subscription = {
  plan: Plan;
  status: "active" | "cancelled" | "expired";
  currentPeriodEnd?: string; // ISO date
};

export type VendorOverview = {
  totalItems: number;
  activeItems: number;
  pendingOrders: number;
  acceptedOrders: number;
  plan: Plan;
};

/** "Active" = switched on by the vendor and not rejected. Counts toward the Free plan limit. */
export const isActive = (i: MenuItem) =>
  i.available && i.approvalStatus !== "rejected";
/** What customers can see on Browse Menu. */
export const isPublic = (i: MenuItem) =>
  i.available && i.approvalStatus === "approved";
