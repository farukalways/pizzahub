export type OrderStatus = "pending" | "accepted" | "rejected" | "cancelled";

export type Order = {
  _id: string;
  customerId: string;
  vendorId: string;
  menuItemId: string;
  // Snapshot saved when the order is created
  itemName: string;
  itemImage: string;
  vendorName: string;
  vendorEmail?: string;
  deliveryDate: string; // ISO date
  deliveryAddress: string;
  message?: string;
  status: OrderStatus;
  createdAt: string; // ISO date
};
