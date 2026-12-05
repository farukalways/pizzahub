"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, SearchX } from "lucide-react";
import { getPublicMenu } from "@/services/menu";
import { labelize } from "@/lib/format";
import type { FoodItem } from "@/types/menu";
import MenuCard from "./MenuCard";

const control =
  "rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500";

export default function BrowseMenu() {
  const [items, setItems] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [location, setLocation] = useState("all");

  useEffect(() => {
    let active = true;
    getPublicMenu()
      .then((l) => active && setItems(l))
      .catch((e: Error) => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(
    () => Array.from(new Set(items.map((i) => i.categoryId))).sort(),
    [items],
  );
  const locations = useMemo(
    () => Array.from(new Set(items.map((i) => i.location))).sort(),
    [items],
  );

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (
      items
        .filter(
          (i) =>
            (category === "all" || i.categoryId === category) &&
            (location === "all" || i.location === location) &&
            (!q || i.name.toLowerCase().includes(q)),
        )
        // featured placement: Premium vendors first (stable for the rest)
        .sort(
          (a, b) =>
            Number(b.vendorInfo.plan === "premium") -
            Number(a.vendorInfo.plan === "premium"),
        )
    );
  }, [items, search, category, location]);

  const filtering =
    search.trim() !== "" || category !== "all" || location !== "all";
  const clear = () => {
    setSearch("");
    setCategory("all");
    setLocation("all");
  };

  return (
    <div className="min-h-[70vh] bg-gray-50">
      <section
        className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
        aria-labelledby="browse-title"
      >
        <h1
          id="browse-title"
          className="text-2xl font-bold text-gray-900 sm:text-3xl"
        >
          Browse menu
        </h1>
        <p className="mt-1 text-gray-600">
          {filtering && !loading
            ? `${shown.length} ${shown.length === 1 ? "dish" : "dishes"} found`
            : "Order from top-rated local kitchens."}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-80">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
              aria-hidden
            />
            <input
              type="search"
              aria-label="Search by name"
              placeholder="Search dishes"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`${control} w-full pl-9`}
            />
          </div>
          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={control}
          >
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {labelize(c)}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className={control}
          >
            <option value="all">All locations</option>
            {locations.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
          {filtering && (
            <button
              type="button"
              onClick={clear}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-red-600 hover:text-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              Clear filters
            </button>
          )}
        </div>

        <div className="mt-8">
          {loading ? (
            <div
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              aria-busy="true"
              aria-label="Loading menu"
            >
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="animate-pulse overflow-hidden rounded-2xl border border-gray-200 bg-white"
                >
                  <div className="aspect-4/3 bg-gray-200" />
                  <div className="space-y-3 p-4">
                    <div className="h-4 w-3/4 rounded bg-gray-200" />
                    <div className="h-3 w-1/2 rounded bg-gray-200" />
                    <div className="h-3 w-2/3 rounded bg-gray-200" />
                    <div className="h-9 rounded bg-gray-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
            >
              {error}
            </p>
          ) : shown.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
              <SearchX className="h-10 w-10 text-gray-400" aria-hidden />
              <p className="mt-3 font-semibold text-gray-800">
                {filtering
                  ? "No dishes match your search"
                  : "No menu items available yet"}
              </p>
              <p className="mt-1 text-sm text-gray-600">
                {filtering
                  ? "Try a different keyword, category or location."
                  : "Please check back soon."}
              </p>
              {filtering && (
                <button
                  type="button"
                  onClick={clear}
                  className="mt-5 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
                >
                  Show all dishes
                </button>
              )}
            </div>
          ) : (
            <>
              <p className="sr-only" aria-live="polite">
                {shown.length} dishes shown
              </p>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {shown.map((i) => (
                  <MenuCard key={i.id} item={i} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
