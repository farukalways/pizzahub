import type { ApprovalStatus, MenuItem } from "./vendor";

export type UserRole = "admin" | "vendor" | "customer";

export type AdminUser = {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  blocked: boolean;
  image?: string;
  phone?: string;
  address?: string;
  plan?: "free" | "premium"; // vendors only
  createdAt: string;
};

export type AdminMenuItem = MenuItem & {
  vendorName: string;
  vendorEmail: string;
};

export type PaymentStatus = "paid" | "pending" | "failed";

/** Payment records are READ-ONLY for admins — there is deliberately no update function for them. */
export type Transaction = {
  _id: string;
  vendorId: string;
  vendorName: string;
  vendorEmail: string;
  plan: "premium";
  amount: number;
  status: PaymentStatus;
  createdAt: string;
};

export type AdminOverview = {
  totalUsers: number;
  totalVendors: number;
  totalCustomers: number;
  totalMenuItems: number;
  pendingMenuItems: number;
  totalTransactions: number;
};

export type ReviewStatus = Extract<ApprovalStatus, "approved" | "rejected">;
