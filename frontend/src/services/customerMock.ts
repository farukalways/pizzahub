// FAKE DATA — delete this whole folder when your Express API is ready.
// State lives in memory: cancel / order / profile edits work until you reload the page.
import type { Order } from "@/types/order";

const wait = (ms = 400) => new Promise((r) => setTimeout(r, ms));

const placeholder = (bg: string, label: string) =>
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><rect width="240" height="240" fill="${bg}"/><text x="120" y="135" font-size="28" font-family="sans-serif" text-anchor="middle" fill="white">${label}</text></svg>`,
  );

// Use these ids to test the order form, e.g. menuItemId="mock-item-1"
export const MOCK_ITEMS = [
  {
    id: "mock-item-1",
    name: "Margherita Pizza",
    image: placeholder("#B5483A", "Pizza"),
    vendorId: "v1",
    vendorName: "Pizza Palace",
    vendorEmail: "palace@example.com",
  },
  {
    id: "mock-item-2",
    name: "Chicken Biryani",
    image: placeholder("#A8731F", "Biryani"),
    vendorId: "v2",
    vendorName: "Dhaka Biryani House",
    vendorEmail: "biryani@example.com",
  },
  {
    id: "mock-item-3",
    name: "Beef Burger",
    image: placeholder("#6B4A2F", "Burger"),
    vendorId: "v3",
    vendorName: "Burger Town",
    vendorEmail: "burger@example.com",
  },
];

const day = (offset: number) =>
  new Date(Date.now() + offset * 86_400_000).toISOString();

const orders: Order[] = [
  {
    _id: "o1",
    customerId: "me",
    vendorId: "v1",
    menuItemId: "mock-item-1",
    itemName: MOCK_ITEMS[0].name,
    itemImage: MOCK_ITEMS[0].image,
    vendorName: MOCK_ITEMS[0].vendorName,
    vendorEmail: MOCK_ITEMS[0].vendorEmail,
    deliveryDate: day(3),
    deliveryAddress: "House 12, Road 5, Dhanmondi, Dhaka",
    message: "Please add extra cheese.",
    status: "pending",
    createdAt: day(-1),
  },
  {
    _id: "o2",
    customerId: "me",
    vendorId: "v2",
    menuItemId: "mock-item-2",
    itemName: MOCK_ITEMS[1].name,
    itemImage: MOCK_ITEMS[1].image,
    vendorName: MOCK_ITEMS[1].vendorName,
    vendorEmail: MOCK_ITEMS[1].vendorEmail,
    deliveryDate: day(5),
    deliveryAddress: "Flat 4B, Gulshan 2, Dhaka",
    message: "",
    status: "pending",
    createdAt: day(-2),
  },
  {
    _id: "o3",
    customerId: "me",
    vendorId: "v3",
    menuItemId: "mock-item-3",
    itemName: MOCK_ITEMS[2].name,
    itemImage: MOCK_ITEMS[2].image,
    vendorName: MOCK_ITEMS[2].vendorName,
    vendorEmail: MOCK_ITEMS[2].vendorEmail,
    deliveryDate: day(1),
    deliveryAddress: "Uttara Sector 7, Dhaka",
    message: "Call before arriving.",
    status: "accepted",
    createdAt: day(-4),
  },
  {
    _id: "o4",
    customerId: "me",
    vendorId: "v1",
    menuItemId: "mock-item-1",
    itemName: MOCK_ITEMS[0].name,
    itemImage: MOCK_ITEMS[0].image,
    vendorName: MOCK_ITEMS[0].vendorName,
    vendorEmail: MOCK_ITEMS[0].vendorEmail,
    deliveryDate: day(-3),
    deliveryAddress: "Mirpur 10, Dhaka",
    message: "",
    status: "rejected",
    createdAt: day(-7),
  },
  {
    _id: "o5",
    customerId: "me",
    vendorId: "v2",
    menuItemId: "mock-item-2",
    itemName: MOCK_ITEMS[1].name,
    itemImage: MOCK_ITEMS[1].image,
    vendorName: MOCK_ITEMS[1].vendorName,
    vendorEmail: MOCK_ITEMS[1].vendorEmail,
    deliveryDate: day(-6),
    deliveryAddress: "Banani, Dhaka",
    message: "",
    status: "cancelled",
    createdAt: day(-10),
  },
];

let profile = {
  name: "Demo Customer",
  email: "customer@example.com",
  image: "",
  phone: "01700000000",
  address: "House 12, Road 5, Dhanmondi, Dhaka",
  role: "customer",
};

export async function getOverview() {
  await wait();
  const c = (s: string) => orders.filter((o) => o.status === s).length;
  return {
    total: orders.length,
    pending: c("pending"),
    accepted: c("accepted"),
    rejected: c("rejected"),
  };
}

export async function getOrders(): Promise<Order[]> {
  await wait();
  return [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function cancelOrder(id: string) {
  await wait();
  const o = orders.find((x) => x._id === id);
  if (!o) throw new Error("Order not found.");
  if (o.status !== "pending")
    throw new Error(
      "This order can't be cancelled. It may already be accepted, rejected or cancelled.",
    );
  o.status = "cancelled";
}

export async function createOrder(input: {
  menuItemId: string;
  deliveryDate: string;
  deliveryAddress: string;
  message: string;
}) {
  await wait();
  const dup = orders.find(
    (o) =>
      o.menuItemId === input.menuItemId &&
      o.deliveryDate.slice(0, 10) === input.deliveryDate &&
      (o.status === "pending" || o.status === "accepted"),
  );
  if (dup)
    throw new Error(
      "You already have an active order for this item on that delivery date.",
    );

  const item =
    MOCK_ITEMS.find((i) => i.id === input.menuItemId) ?? MOCK_ITEMS[0];
  orders.push({
    _id: `o${Date.now()}`,
    customerId: "me",
    vendorId: item.vendorId,
    menuItemId: input.menuItemId,
    itemName: item.name,
    itemImage: item.image,
    vendorName: item.vendorName,
    vendorEmail: item.vendorEmail,
    deliveryDate: new Date(input.deliveryDate).toISOString(),
    deliveryAddress: input.deliveryAddress,
    message: input.message,
    status: "pending",
    createdAt: new Date().toISOString(),
  });
}

export async function getProfile() {
  await wait();
  return { ...profile };
}

export async function updateProfile(input: {
  name: string;
  image: string;
  phone: string;
  address: string;
}) {
  await wait();
  profile = { ...profile, ...input }; // role is never changed
}

export async function uploadImage(file: File) {
  await wait(200);
  return URL.createObjectURL(file); // local preview only
}
