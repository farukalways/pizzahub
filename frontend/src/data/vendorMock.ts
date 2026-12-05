// FAKE DATA — delete this file when your Express API is ready.
// State lives in memory: changes work until you reload the page.
import {
  FREE_PLAN_LIMIT,
  isActive,
  type MenuItem,
  type MenuItemInput,
  type Subscription,
  type VendorOrder,
  type VendorOverview,
} from "@/types/vendor";

const wait = (ms = 400) => new Promise((r) => setTimeout(r, ms));
const day = (offset: number) =>
  new Date(Date.now() + offset * 86_400_000).toISOString();

const img = (bg: string, label: string) =>
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><rect width="240" height="240" fill="${bg}"/><text x="120" y="135" font-size="28" font-family="sans-serif" text-anchor="middle" fill="white">${label}</text></svg>`,
  );

// 2 active items (1 approved, 1 pending) → one more can be added on the Free plan before the limit hits.
let items: MenuItem[] = [
  {
    _id: "m1",
    vendorId: "me",
    name: "Margherita Pizza",
    category: "Pizza",
    description: "Classic tomato, mozzarella and fresh basil on a thin crust.",
    price: 650,
    location: "Dhanmondi, Dhaka",
    image: img("#B5483A", "Pizza"),
    approvalStatus: "approved",
    available: true,
    createdAt: day(-20),
  },
  {
    _id: "m2",
    vendorId: "me",
    name: "Beef Burger",
    category: "Burger",
    description: "Juicy beef patty with cheddar, lettuce and house sauce.",
    price: 420,
    location: "Gulshan, Dhaka",
    image: img("#6B4A2F", "Burger"),
    approvalStatus: "pending",
    available: true,
    createdAt: day(-2),
  },
  {
    _id: "m3",
    vendorId: "me",
    name: "Chicken Biryani",
    category: "Biryani",
    description: "Aromatic basmati rice slow-cooked with spiced chicken.",
    price: 380,
    location: "Uttara, Dhaka",
    image: img("#A8731F", "Biryani"),
    approvalStatus: "approved",
    available: false,
    createdAt: day(-15),
  },
  {
    _id: "m4",
    vendorId: "me",
    name: "Mystery Combo",
    category: "Other",
    description: "Assorted items — rejected by admin for unclear description.",
    price: 999,
    location: "Mirpur, Dhaka",
    image: img("#555555", "Combo"),
    approvalStatus: "rejected",
    available: true,
    createdAt: day(-8),
  },
];

const o = (
  id: string,
  itemIdx: number,
  c: [string, string, string],
  dd: number,
  addr: string,
  msg: string,
  status: VendorOrder["status"],
  created: number,
): VendorOrder => ({
  _id: id,
  customerId: `c-${id}`,
  vendorId: "me",
  menuItemId: items[itemIdx]._id,
  itemName: items[itemIdx].name,
  itemImage: items[itemIdx].image,
  vendorName: "My Kitchen",
  deliveryDate: day(dd),
  deliveryAddress: addr,
  message: msg,
  status,
  createdAt: day(created),
  customerName: c[0],
  customerEmail: c[1],
  customerPhone: c[2],
});

const orders: VendorOrder[] = [
  o(
    "vo1",
    0,
    ["Rahim Uddin", "rahim@example.com", "01711111111"],
    2,
    "House 12, Road 5, Dhanmondi, Dhaka",
    "Please add extra cheese.",
    "pending",
    -1,
  ),
  o(
    "vo2",
    1,
    ["Nusrat Jahan", "nusrat@example.com", "01822222222"],
    4,
    "Flat 4B, Gulshan 2, Dhaka",
    "",
    "pending",
    -1,
  ),
  o(
    "vo3",
    0,
    ["Tanvir Ahmed", "tanvir@example.com", "01933333333"],
    1,
    "Uttara Sector 7, Dhaka",
    "Call before arriving.",
    "accepted",
    -3,
  ),
  o(
    "vo4",
    2,
    ["Sadia Islam", "sadia@example.com", ""],
    -2,
    "Mirpur 10, Dhaka",
    "",
    "rejected",
    -6,
  ),
  o(
    "vo5",
    0,
    ["Imran Hossain", "imran@example.com", "01644444444"],
    -5,
    "Banani, Dhaka",
    "",
    "cancelled",
    -9,
  ),
];

let subscription: Subscription = { plan: "free", status: "active" };

const activeCount = () => items.filter(isActive).length;
const assertCanActivate = () => {
  if (subscription.plan === "free" && activeCount() >= FREE_PLAN_LIMIT)
    throw new Error(
      `Free plan allows a maximum of ${FREE_PLAN_LIMIT} active menu items. Upgrade to Premium to add more.`,
    );
};

export async function getOverview(): Promise<VendorOverview> {
  await wait();
  return {
    totalItems: items.length,
    activeItems: activeCount(),
    pendingOrders: orders.filter((x) => x.status === "pending").length,
    acceptedOrders: orders.filter((x) => x.status === "accepted").length,
    plan: subscription.plan,
  };
}

export async function getMyItems(): Promise<MenuItem[]> {
  await wait();
  return [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createMenuItem(input: MenuItemInput): Promise<MenuItem> {
  await wait();
  assertCanActivate();
  const item: MenuItem = {
    ...input,
    _id: `m${Date.now()}`,
    vendorId: "me",
    approvalStatus: "pending",
    available: true,
    createdAt: new Date().toISOString(),
  };
  items.push(item);
  return item;
}

export async function updateMenuItem(
  id: string,
  input: MenuItemInput,
): Promise<MenuItem> {
  await wait();
  const item = items.find((i) => i._id === id);
  if (!item) throw new Error("Menu item not found.");
  Object.assign(item, input); // approval status and ownership never change here
  return { ...item };
}

export async function deleteMenuItem(id: string): Promise<void> {
  await wait();
  if (!items.some((i) => i._id === id)) throw new Error("Menu item not found.");
  items = items.filter((i) => i._id !== id);
}

export async function setItemAvailability(
  id: string,
  available: boolean,
): Promise<void> {
  await wait(250);
  const item = items.find((i) => i._id === id);
  if (!item) throw new Error("Menu item not found.");
  if (available && item.approvalStatus === "rejected")
    throw new Error("Rejected items can't be made available.");
  if (available && !isActive(item)) assertCanActivate();
  item.available = available;
}

export async function getOrders(): Promise<VendorOrder[]> {
  await wait();
  return [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function updateOrderStatus(
  id: string,
  status: "accepted" | "rejected",
): Promise<void> {
  await wait(300);
  const order = orders.find((x) => x._id === id);
  if (!order) throw new Error("Order not found.");
  if (order.status !== "pending")
    throw new Error("Only pending orders can be accepted or rejected.");
  order.status = status;
}

export async function getSubscription(): Promise<Subscription> {
  await wait(250);
  return { ...subscription };
}

// Mock: "pays" instantly. The real API returns a Stripe Checkout URL instead.
export async function createCheckoutSession(): Promise<{ url?: string }> {
  await wait(700);
  subscription = {
    plan: "premium",
    status: "active",
    currentPeriodEnd: day(30),
  };
  return {};
}
