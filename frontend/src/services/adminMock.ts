// FAKE DATA — delete this file when your Express API is ready.
// State lives in memory: changes work until you reload the page.
import type {
  AdminMenuItem,
  AdminOverview,
  AdminUser,
  ReviewStatus,
  Transaction,
} from "@/types/admin";

const wait = (ms = 400) => new Promise((r) => setTimeout(r, ms));
const day = (offset: number) =>
  new Date(Date.now() + offset * 86_400_000).toISOString();
const img = (bg: string, label: string) =>
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><rect width="240" height="240" fill="${bg}"/><text x="120" y="135" font-size="28" font-family="sans-serif" text-anchor="middle" fill="white">${label}</text></svg>`,
  );

const users: AdminUser[] = [
  {
    _id: "u1",
    name: "Site Admin",
    email: "admin@example.com",
    role: "admin",
    blocked: false,
    createdAt: day(-120),
  },
  {
    _id: "u2",
    name: "Pizza Palace",
    email: "palace@example.com",
    role: "vendor",
    blocked: false,
    plan: "premium",
    phone: "01711000001",
    address: "Dhanmondi, Dhaka",
    createdAt: day(-90),
  },
  {
    _id: "u3",
    name: "Burger Town",
    email: "burger@example.com",
    role: "vendor",
    blocked: false,
    plan: "free",
    phone: "01711000002",
    address: "Gulshan, Dhaka",
    createdAt: day(-60),
  },
  {
    _id: "u4",
    name: "Dhaka Biryani House",
    email: "biryani@example.com",
    role: "vendor",
    blocked: false,
    plan: "premium",
    phone: "01711000003",
    address: "Uttara, Dhaka",
    createdAt: day(-45),
  },
  {
    _id: "u5",
    name: "Sweet Corner",
    email: "sweet@example.com",
    role: "vendor",
    blocked: false,
    plan: "free",
    address: "Mirpur, Dhaka",
    createdAt: day(-20),
  },
  {
    _id: "u6",
    name: "Rahim Uddin",
    email: "rahim@example.com",
    role: "customer",
    blocked: false,
    phone: "01811000001",
    address: "House 12, Road 5, Dhanmondi",
    createdAt: day(-70),
  },
  {
    _id: "u7",
    name: "Nusrat Jahan",
    email: "nusrat@example.com",
    role: "customer",
    blocked: false,
    phone: "01811000002",
    createdAt: day(-50),
  },
  {
    _id: "u8",
    name: "Tanvir Ahmed",
    email: "tanvir@example.com",
    role: "customer",
    blocked: true,
    createdAt: day(-30),
  },
  {
    _id: "u9",
    name: "Sadia Islam",
    email: "sadia@example.com",
    role: "customer",
    blocked: false,
    address: "Mirpur 10, Dhaka",
    createdAt: day(-10),
  },
  {
    _id: "u10",
    name: "Imran Hossain",
    email: "imran@example.com",
    role: "customer",
    blocked: false,
    createdAt: day(-3),
  },
];

const mi = (
  id: string,
  vendorIdx: number,
  name: string,
  category: string,
  price: number,
  location: string,
  status: AdminMenuItem["approvalStatus"],
  available: boolean,
  color: string,
  created: number,
): AdminMenuItem => ({
  _id: id,
  vendorId: users[vendorIdx]._id,
  vendorName: users[vendorIdx].name,
  vendorEmail: users[vendorIdx].email,
  name,
  category,
  description: `${name} — freshly prepared and delivered hot.`,
  price,
  location,
  image: img(color, category),
  approvalStatus: status,
  available,
  createdAt: day(created),
});

let items: AdminMenuItem[] = [
  mi(
    "m1",
    1,
    "Margherita Pizza",
    "Pizza",
    650,
    "Dhanmondi, Dhaka",
    "approved",
    true,
    "#B5483A",
    -30,
  ),
  mi(
    "m2",
    1,
    "Pepperoni Pizza",
    "Pizza",
    790,
    "Dhanmondi, Dhaka",
    "pending",
    true,
    "#9C3B2E",
    -1,
  ),
  mi(
    "m3",
    2,
    "Beef Burger",
    "Burger",
    420,
    "Gulshan, Dhaka",
    "pending",
    true,
    "#6B4A2F",
    -2,
  ),
  mi(
    "m4",
    2,
    "Chicken Burger",
    "Burger",
    360,
    "Gulshan, Dhaka",
    "approved",
    true,
    "#7A5636",
    -12,
  ),
  mi(
    "m5",
    3,
    "Chicken Biryani",
    "Biryani",
    380,
    "Uttara, Dhaka",
    "approved",
    false,
    "#A8731F",
    -25,
  ),
  mi(
    "m6",
    3,
    "Kacchi Biryani",
    "Biryani",
    520,
    "Uttara, Dhaka",
    "approved",
    true,
    "#8F6119",
    -18,
  ),
  mi(
    "m7",
    4,
    "Rasmalai Box",
    "Dessert",
    300,
    "Mirpur, Dhaka",
    "pending",
    true,
    "#B98A4C",
    -1,
  ),
  mi(
    "m8",
    4,
    "Totally Not Spam Deal!!!",
    "Other",
    1,
    "Mirpur, Dhaka",
    "rejected",
    true,
    "#555555",
    -6,
  ),
];

const tx = (
  id: string,
  vIdx: number,
  amount: number,
  status: Transaction["status"],
  created: number,
): Transaction => ({
  _id: id,
  vendorId: users[vIdx]._id,
  vendorName: users[vIdx].name,
  vendorEmail: users[vIdx].email,
  plan: "premium",
  amount,
  status,
  createdAt: day(created),
});
const transactions: Transaction[] = [
  tx("t1", 1, 999, "paid", -88),
  tx("t2", 3, 999, "paid", -44),
  tx("t3", 2, 999, "failed", -10),
  tx("t4", 4, 999, "pending", -1),
  tx("t5", 2, 999, "failed", -9),
];

const match = (text: string, q: string) =>
  text.toLowerCase().includes(q.trim().toLowerCase());

export async function getOverview(): Promise<AdminOverview> {
  await wait();
  return {
    totalUsers: users.length,
    totalVendors: users.filter((u) => u.role === "vendor").length,
    totalCustomers: users.filter((u) => u.role === "customer").length,
    totalMenuItems: items.length,
    pendingMenuItems: items.filter((i) => i.approvalStatus === "pending")
      .length,
    totalTransactions: transactions.length,
  };
}

export async function getUsers(f: {
  search?: string;
  role?: string;
}): Promise<AdminUser[]> {
  await wait(250);
  return users
    .filter(
      (u) =>
        (!f.role || f.role === "all" || u.role === f.role) &&
        (!f.search || match(u.name, f.search) || match(u.email, f.search)),
    )
    .map((u) => ({ ...u }));
}

export async function setUserBlocked(
  id: string,
  blocked: boolean,
): Promise<void> {
  await wait(300);
  const u = users.find((x) => x._id === id);
  if (!u) throw new Error("User not found.");
  if (u.role === "admin") throw new Error("Admin accounts can't be blocked.");
  u.blocked = blocked;
}

export async function getMenuItems(f: {
  search?: string;
  status?: string;
  category?: string;
}): Promise<AdminMenuItem[]> {
  await wait(250);
  return items
    .filter(
      (i) =>
        (!f.status || f.status === "all" || i.approvalStatus === f.status) &&
        (!f.category || f.category === "all" || i.category === f.category) &&
        (!f.search || match(i.name, f.search) || match(i.vendorName, f.search)),
    )
    .map((i) => ({ ...i }));
}

export async function setItemStatus(
  id: string,
  status: ReviewStatus,
): Promise<void> {
  await wait(300);
  const i = items.find((x) => x._id === id);
  if (!i) throw new Error("Menu item not found.");
  i.approvalStatus = status;
}

export async function deleteItem(id: string): Promise<void> {
  await wait(300);
  if (!items.some((i) => i._id === id)) throw new Error("Menu item not found.");
  items = items.filter((i) => i._id !== id);
}

export async function getTransactions(f: {
  status?: string;
}): Promise<Transaction[]> {
  await wait(250);
  return transactions
    .filter((t) => !f.status || f.status === "all" || t.status === f.status)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((t) => ({ ...t }));
}
