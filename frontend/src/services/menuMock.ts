// FAKE DATA — delete this file when your Express API is ready.
// You can also paste your own foodItems here (add description / images / approvalStatus / available).
import type { FoodItem, VendorInfo } from "@/types/menu";

const wait = (ms = 450) => new Promise((r) => setTimeout(r, ms));

const svg = (bg: string, label: string) =>
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="${bg}"/><text x="400" y="320" font-size="48" font-family="sans-serif" text-anchor="middle" fill="white">${label}</text></svg>`,
  );
const gallery = (color: string, label: string) => [
  svg(color, label),
  svg(color + "CC", `${label} 2`),
  svg(color + "99", `${label} 3`),
];

const vendors: Record<string, VendorInfo> = {
  v1: {
    id: "v1",
    name: "Nawab's Dastarkhwan",
    location: "Dhanmondi, Dhaka",
    cuisines: ["Biryani", "Mughlai", "Kebab"],
    rating: 4.8,
    reviewCount: 640,
    deliveryTime: "30-40 mins",
    minOrder: 200,
    plan: "premium",
  },
  v2: {
    id: "v2",
    name: "Pizza Palace",
    location: "Gulshan, Dhaka",
    cuisines: ["Pizza", "Italian"],
    rating: 4.6,
    reviewCount: 410,
    deliveryTime: "35-45 mins",
    minOrder: 300,
    plan: "free",
  },
  v3: {
    id: "v3",
    name: "Burger Town",
    location: "Uttara, Dhaka",
    cuisines: ["Burgers", "Fast Food"],
    rating: 4.4,
    reviewCount: 280,
    deliveryTime: "25-35 mins",
    minOrder: 150,
    plan: "free",
  },
  v4: {
    id: "v4",
    name: "Dragon Wok",
    location: "Banani, Dhaka",
    cuisines: ["Chinese", "Thai"],
    rating: 4.5,
    reviewCount: 190,
    deliveryTime: "30-40 mins",
    minOrder: 250,
    plan: "premium",
  },
  v5: {
    id: "v5",
    name: "Sweet Corner",
    location: "Mirpur, Dhaka",
    cuisines: ["Desserts", "Sweets"],
    rating: 4.7,
    reviewCount: 120,
    deliveryTime: "20-30 mins",
    minOrder: 100,
    plan: "free",
  },
};

const item = (
  id: string,
  vId: string,
  name: string,
  categoryId: string,
  price: number,
  color: string,
  description: string,
  extra: Partial<FoodItem> = {},
): FoodItem => {
  const v = vendors[vId];
  const images = gallery(color, name.split(" ")[0]);
  return {
    id,
    name,
    vendorId: vId,
    vendorName: v.name,
    categoryId,
    image: images[0],
    images,
    price,
    location: v.location,
    vendorInfo: v,
    description,
    approvalStatus: "approved",
    available: true,
    ...extra,
  };
};

const items: FoodItem[] = [
  item(
    "f1",
    "v1",
    "Special Kacchi Biryani (Half)",
    "biryani",
    240,
    "#A8731F",
    "Fragrant basmati rice layered with tender marinated mutton and slow-cooked on dum. Served with borhani and salad.",
    {
      originalPrice: 280,
      rating: 4.8,
      reviewCount: 215,
      deliveryTime: "30-40 mins",
      badge: "Best Seller",
    },
  ),
  item(
    "f2",
    "v2",
    "Margherita Pizza",
    "pizza",
    650,
    "#B5483A",
    "Classic tomato sauce, fresh mozzarella and basil on a hand-stretched thin crust.",
    { rating: 4.6, reviewCount: 98, deliveryTime: "35-45 mins" },
  ),
  item(
    "f3",
    "v3",
    "Beef Burger",
    "burger",
    420,
    "#6B4A2F",
    "Juicy beef patty, cheddar, crisp lettuce and our house sauce in a toasted bun.",
    { rating: 4.4, reviewCount: 143, deliveryTime: "25-35 mins" },
  ),
  item(
    "f4",
    "v4",
    "Chicken Chowmein",
    "chinese",
    320,
    "#8A5A2B",
    "Wok-tossed noodles with chicken, crunchy vegetables and soy-garlic sauce.",
    { rating: 4.5, reviewCount: 76, deliveryTime: "30-40 mins" },
  ),
  item(
    "f5",
    "v5",
    "Rasmalai Box (6 pcs)",
    "dessert",
    300,
    "#B98A4C",
    "Soft chhana dumplings soaked in chilled saffron-cardamom milk.",
    { rating: 4.7, reviewCount: 54, deliveryTime: "20-30 mins" },
  ),
  item(
    "f9",
    "v3",
    "Chicken Burger",
    "burger",
    360,
    "#7A5636",
    "Crispy fried chicken fillet with mayo, pickles and lettuce.",
    { rating: 4.3, reviewCount: 61 },
  ),
  // Not in Browse Menu (approved but switched off) — details page shows "currently unavailable"
  item(
    "f6",
    "v1",
    "Kacchi Platter (Full)",
    "biryani",
    980,
    "#8F6119",
    "Full kacchi platter for sharing.",
    { available: false },
  ),
  // Hidden from customers entirely → "not found"
  item(
    "f7",
    "v2",
    "Pepperoni Pizza",
    "pizza",
    790,
    "#9C3B2E",
    "Pending admin approval.",
    { approvalStatus: "pending" },
  ),
  item(
    "f8",
    "v5",
    "Totally Not Spam Deal",
    "other",
    1,
    "#555555",
    "Rejected by admin.",
    { approvalStatus: "rejected" },
  ),
];

/** Browse Menu: only approved AND active items. */
export async function getPublicMenu(): Promise<FoodItem[]> {
  await wait();
  return items
    .filter((i) => i.approvalStatus === "approved" && i.available !== false)
    .map((i) => ({ ...i }));
}

/** Details: approved items only (pending / rejected behave like they don't exist). */
export async function getMenuItem(id: string): Promise<FoodItem> {
  await wait();
  const found = items.find(
    (i) => i.id === id && i.approvalStatus === "approved",
  );
  if (!found)
    throw new Error(
      "We couldn't find this menu item. It may have been removed, or the link is incorrect.",
    );
  return { ...found };
}
