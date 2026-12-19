"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  fetchPublicMenuItems,
  formatLocationLabel,
  isItemOrderable,
  type PublicMenuItem,
} from "@/lib/menu-api";

const PIZZA_CATEGORIES = [
  {
    name: "Classic Pizzas",
    slug: "Classic Pizzas",
    description: "Timeless Margherita, Pepperoni, and cheesy favorites.",
    image:
      "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Vegetarian Pizzas",
    slug: "Vegetarian Pizzas",
    description: "Loaded with fresh garden veggies, olives, and herbs.",
    image:
      "https://images.unsplash.com/photo-1511689660979-10d2b1aada49?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Meat Lovers",
    slug: "Meat Lovers",
    description: "Hearty toppings of beef, chicken, sausage, and pepperoni.",
    image:
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Specialty / Gourmet Pizzas",
    slug: "Specialty / Gourmet Pizzas",
    description: "Chef-crafted artisan flavors and signature sauces.",
    image:
      "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Sides & Appetizers",
    slug: "Sides & Appetizers",
    description: "Crispy garlic bread, cheesy sticks, and spicy wings.",
    image:
      "https://images.unsplash.com/photo-1541745537411-b8046dc6d66c?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Beverages & Desserts",
    slug: "Beverages & Desserts",
    description: "Chilled drinks and sweet treats to complete your meal.",
    image:
      "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80",
  },
];

const WHY_CHOOSE_FEATURES = [
  {
    title: "Verified Local Vendors",
    description:
      "Every kitchen and menu item is reviewed and approved before going live for orders.",
  },
  {
    title: "Fresh & Hot Delivery",
    description:
      "Schedule your preferred delivery date and receive oven-fresh pizza right at your door.",
  },
  {
    title: "Transparent Order Tracking",
    description:
      "Track every order from Pending to Accepted or Rejected directly from your dashboard.",
  },
  {
    title: "Flexible Cancellation",
    description:
      "Changed your mind? Cancel any pending order anytime before the vendor confirms it.",
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Browse & Filter Menu",
    description:
      "Explore approved pizzas, sides, and combos by category, vendor, or location.",
  },
  {
    step: "02",
    title: "Customize & Place Order",
    description:
      "Choose your size, add-ons, delivery date, and address in a quick order form.",
  },
  {
    step: "03",
    title: "Track & Enjoy",
    description:
      "Get instant status updates from the vendor and enjoy hot pizza at your doorstep.",
  },
];

export default function HomePage() {
  const [menuItems, setMenuItems] = useState<PublicMenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadFeatured() {
      setLoading(true);
      setHasError(false);
      try {
        const items = await fetchPublicMenuItems();
        if (!active) return;
        setMenuItems(Array.isArray(items) ? items : []);
      } catch (err) {
        if (!active) return;
        // আসল এরর শুধু কনসোলে থাকবে, ইউজারকে দেখানো হবে না
        console.error("Failed to load featured menu items:", err);
        setMenuItems([]);
        setHasError(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadFeatured();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  // শুধু approved এবং active আইটেমগুলোর মধ্যে অন্তত ৬টি (সর্বোচ্চ ৬ বা তার বেশি চাইলে slice পরিবর্তন করুন)
  const featuredItems = useMemo(() => {
    return menuItems.filter((item) => isItemOrderable(item)).slice(0, 6);
  }, [menuItems]);

  return (
    <div className="bg-[#FAFAFA] text-slate-900">
      {/* 1. BANNER SECTION */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <Image
          src="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1800&q=80"
          alt="Freshly baked hot pizza"
          fill
          className="object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-linear-to-r from-slate-950/90 via-slate-950/65 to-slate-950/30" />

        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-[#E63946]/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-red-300">
              Freshly Baked • Local Kitchens
            </span>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Hot &amp; Fresh Pizza Delivered to Your Door
            </h1>
            <p className="mt-5 text-base leading-relaxed text-slate-200 sm:text-lg">
              Discover hand-tossed classics, gourmet specialties, and crispy
              sides from approved local vendors. Order easily and track your
              delivery status in real time.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/browse-menu"
                className="inline-flex items-center justify-center rounded-xl bg-[#E63946] px-7 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:opacity-95"
              >
                Explore Pizza Menu
              </Link>
              <Link
                href="/customer/dashboard/my-orders"
                className="inline-flex items-center justify-center rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                Track My Orders
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. DYNAMIC SECTION 1: FEATURED MENU ITEMS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#E63946]">
              Chef&apos;s Picks
            </p>
            <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              Featured Menu Items
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Handpicked approved and active dishes from our trusted vendors.
            </p>
          </div>
          <Link
            href="/browse-menu"
            className="text-sm font-semibold text-[#E63946] hover:underline"
          >
            View All Menu Items →
          </Link>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-20">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-[#E63946]" />
            <p className="mt-4 text-sm font-medium text-slate-500">
              Loading delicious items...
            </p>
          </div>
        ) : hasError || featuredItems.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-2xl">
              🍕
            </div>
            <p className="mt-4 text-lg font-bold text-slate-800">
              No items available right now
            </p>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
              {hasError
                ? "We couldn't load the menu at the moment. Please try again in a little while."
                : "Please check back soon once vendors publish approved items."}
            </p>
            {hasError && (
              <button
                type="button"
                onClick={() => setReloadKey((key) => key + 1)}
                className="mt-6 inline-flex items-center justify-center rounded-lg bg-[#E63946] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-95"
              >
                Try Again
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredItems.map((item) => {
              const displayImage =
                item.imageUrl ||
                (Array.isArray(item.images) ? item.images[0] : "") ||
                "/placeholder-food.jpg";
              const displayPrice = Number(item.price ?? item.basePrice ?? 0);

              return (
                <article
                  key={item._id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
                >
                  <div className="relative h-52 w-full overflow-hidden bg-slate-100">
                    <Image
                      src={displayImage}
                      alt={item.name}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover transition duration-300 group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#E63946] shadow-sm">
                      {item.categoryName}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-lg font-bold text-slate-900 line-clamp-1">
                        {item.name}
                      </h3>
                      <span className="shrink-0 text-lg font-extrabold text-[#E63946]">
                        ৳{displayPrice.toFixed(0)}
                      </span>
                    </div>

                    <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                      <p>
                        <span className="font-semibold text-slate-800">
                          Vendor:
                        </span>{" "}
                        {item.vendorName ||
                          `Kitchen #${String(item.vendorId || "").slice(-4)}`}
                      </p>
                      <p>
                        <span className="font-semibold text-slate-800">
                          Location:
                        </span>{" "}
                        {formatLocationLabel(item)}
                      </p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-100">
                      <Link
                        href={`/browse-menu/${item._id}`}
                        className="inline-flex w-full items-center justify-center rounded-lg bg-[#E63946] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-95"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. DYNAMIC SECTION 2: PIZZA CATEGORIES */}
      <section className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-[#E63946]">
              Explore By Taste
            </p>
            <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              Pizza Categories
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">
              Pick your favorite category to discover freshly prepared items
              from local kitchens.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PIZZA_CATEGORIES.map((category) => (
              <Link
                key={category.name}
                href={`/browse-menu?category=${encodeURIComponent(
                  category.slug,
                )}`}
                className="group relative flex h-52 flex-col justify-end overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 p-5 shadow-sm"
              >
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover opacity-70 transition duration-300 group-hover:scale-105 group-hover:opacity-80"
                />
                <div className="absolute inset-0 bg-linear-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
                <div className="relative z-10 text-white">
                  <h3 className="text-xl font-bold">{category.name}</h3>
                  <p className="mt-1 text-xs text-slate-200">
                    {category.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. EXTRA SECTION 1: WHY CHOOSE PIZZAHUB? */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-[#E63946]">
            Our Promise
          </p>
          <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Why Choose PizzaHub?
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">
            Built for food lovers who value quality kitchens, simple ordering,
            and reliable delivery updates.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_CHOOSE_FEATURES.map((feature, index) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-sm font-bold text-[#E63946]">
                0{index + 1}
              </span>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. EXTRA SECTION 2: HOW PIZZAHUB WORKS */}
      <section className="border-t border-slate-200 bg-slate-900 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-red-400">
              Simple Process
            </p>
            <h2 className="mt-1 text-3xl font-bold tracking-tight">
              How PizzaHub Works
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-800 bg-slate-800/50 p-6"
              >
                <span className="text-3xl font-extrabold text-[#E63946]">
                  {item.step}
                </span>
                <h3 className="mt-3 text-lg font-bold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
