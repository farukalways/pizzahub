"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  fetchCurrentSessionUser,
  fetchPublicCategories,
  fetchPublicMenuItems,
  formatLocationLabel,
  type ActiveSessionUser,
  type PublicCategory,
  type PublicMenuItem,
} from "@/lib/menu-api";
import Image from "next/image";

const FRIENDLY_ERROR =
  "We couldn't load the menu right now. Please check your connection and try again.";

export default function BrowseMenuPage() {
  const router = useRouter();

  const [items, setItems] = useState<PublicMenuItem[]>([]);
  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [user, setUser] = useState<ActiveSessionUser | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);
      setError("");
      try {
        const [menuData, categoryData, sessionUser] = await Promise.all([
          fetchPublicMenuItems(),
          fetchPublicCategories().catch(() => []),
          fetchCurrentSessionUser().catch(() => null),
        ]);

        if (!active) return;
        setItems(menuData);
        setCategories(categoryData);
        setUser(sessionUser);
      } catch (err) {
        if (!active) return;
        // Real error only in the console, never shown to visitors
        console.error("Failed to load menu:", err);
        setItems([]);
        setError(FRIENDLY_ERROR);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const locationOptions = useMemo(() => {
    const set = new Set<string>();
    items.forEach((item) => {
      const label = formatLocationLabel(item);
      if (label !== "Location not specified") set.add(label);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [items]);

  const categoryOptions = useMemo(() => {
    if (categories.length > 0) {
      return categories.map((c) => ({ id: c._id, name: c.name }));
    }
    const map = new Map<string, string>();
    items.forEach((item) => {
      if (item.categoryId && item.categoryName) {
        map.set(item.categoryId, item.categoryName);
      }
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [categories, items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesName = !q || item.name.toLowerCase().includes(q);
      const matchesCategory =
        !selectedCategory ||
        item.categoryId === selectedCategory ||
        item.categorySlug === selectedCategory;
      const matchesLocation =
        !selectedLocation || formatLocationLabel(item) === selectedLocation;
      return matchesName && matchesCategory && matchesLocation;
    });
  }, [items, searchQuery, selectedCategory, selectedLocation]);

  const handleViewDetails = (itemId: string) => {
    const targetPath = `/browse-menu/${itemId}`;
    if (!user) {
      router.push(`/login?callbackUrl=${encodeURIComponent(targetPath)}`);
      return;
    }
    router.push(targetPath);
  };

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("");
    setSelectedLocation("");
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Browse Menu
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Explore approved dishes from PizzaHub kitchens.
          </p>
        </div>
        {!loading && !error && (
          <p className="text-sm font-medium text-slate-500">
            Showing {filteredItems.length} of {items.length} items
          </p>
        )}
      </div>

      {/* Search & Filters */}
      {!error && (
        <section className="mb-8 grid gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <label
              htmlFor="menu-search"
              className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Search by Name
            </label>
            <input
              id="menu-search"
              type="text"
              placeholder="Search pizza, sides, drinks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#E63946] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="menu-category"
              className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Category
            </label>
            <select
              id="menu-category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#E63946] focus:outline-none"
            >
              <option value="">All Categories</option>
              {categoryOptions.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="menu-location"
              className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Location
            </label>
            <select
              id="menu-location"
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#E63946] focus:outline-none"
            >
              <option value="">All Locations</option>
              {locationOptions.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>
        </section>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800">
            Something went wrong
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
            {error}
          </p>
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="mt-4 rounded-lg bg-[#E63946] px-4 py-2 text-sm font-medium text-white hover:opacity-95"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="animate-pulse overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <div className="h-48 w-full bg-slate-200" />
              <div className="space-y-3 p-4">
                <div className="h-4 w-1/3 rounded bg-slate-200" />
                <div className="h-6 w-2/3 rounded bg-slate-200" />
                <div className="h-4 w-1/2 rounded bg-slate-200" />
                <div className="h-10 w-full rounded bg-slate-200" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredItems.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
          <h2 className="text-lg font-semibold text-slate-800">
            No menu items found
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search or changing the category and location
            filters.
          </p>
          {(searchQuery || selectedCategory || selectedLocation) && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-lg bg-[#E63946] px-4 py-2 text-sm font-medium text-white hover:opacity-95"
            >
              Reset Filters
            </button>
          )}
        </div>
      )}

      {/* Menu Cards Grid */}
      {!loading && !error && filteredItems.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => {
            const displayPrice = Number(item.price ?? item.basePrice ?? 0);
            const vendorLabel =
              item.vendorName || `Kitchen #${item.vendorId.slice(-4)}`;

            return (
              <article
                key={item._id}
                className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <div>
                  <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                    <Image
                      width={80}
                      height={80}
                      src={item.imageUrl || "/placeholder-food.jpg"}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-sm">
                      {item.categoryName}
                    </span>
                  </div>

                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-lg font-bold text-slate-900">
                        {item.name}
                      </h2>
                      <span className="shrink-0 text-lg font-bold text-[#E63946]">
                        ৳{displayPrice.toFixed(0)}
                      </span>
                    </div>

                    <div className="mt-3 space-y-1 text-xs text-slate-600">
                      <p>
                        <span className="font-semibold text-slate-700">
                          Vendor:
                        </span>{" "}
                        {vendorLabel}
                      </p>
                      <p>
                        <span className="font-semibold text-slate-700">
                          Location:
                        </span>{" "}
                        {formatLocationLabel(item)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 p-4">
                  <button
                    type="button"
                    onClick={() => handleViewDetails(item._id)}
                    className="w-full rounded-lg bg-[#E63946] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-95"
                  >
                    View Details
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
