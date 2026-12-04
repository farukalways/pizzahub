"use client";

import { useEffect, useState } from "react";
import { Check, Clock, Plus, SearchX } from "lucide-react";
import type { FoodBadge, FoodItem } from "@/types/home";
import { FoodImage } from "./FoodImage";
import { RatingBadge } from "./Rating";
import { SectionHeader } from "./SectionHeader";
import { cn, formatBDT } from "@/lib/format";

const BADGE_STYLES: Record<FoodBadge, string> = {
  "Best Seller": "bg-red-600 text-white",
  Hot: "bg-red-50 text-red-700 border border-red-200",
  New: "bg-green-50 text-green-700 border border-green-200",
  Combo: "bg-amber-50 text-amber-800 border border-amber-200",
  "Top Rated": "bg-gray-900 text-white",
};

function FoodCard({
  item,
  onAdd,
}: {
  item: FoodItem;
  onAdd: (item: FoodItem) => void;
}) {
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!justAdded) return;
    const t = setTimeout(() => setJustAdded(false), 1200);
    return () => clearTimeout(t);
  }, [justAdded]);

  const discount = item.originalPrice
    ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
    : 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition-shadow hover:shadow-lg">
      <div className="relative">
        <FoodImage
          src={item.image}
          alt={item.name}
          className="aspect-4/3 w-full"
        />
        {item.badge && (
          <span
            className={cn(
              "absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold",
              BADGE_STYLES[item.badge],
            )}
          >
            {item.badge}
          </span>
        )}
        {discount > 0 && (
          <span className="absolute right-3 top-3 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-red-700 shadow-sm">
            {discount}% off
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 min-h-12 font-semibold text-gray-800">
          {item.name}
        </h3>
        <p className="mt-0.5 text-sm text-gray-500">{item.vendorName}</p>

        <div className="mb-4 mt-3 flex items-center justify-between">
          <RatingBadge rating={item.rating} reviewCount={item.reviewCount} />
          <span className="inline-flex items-center gap-1 text-sm text-gray-600">
            <Clock className="h-4 w-4 text-gray-400" aria-hidden />
            {item.deliveryTime}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-gray-100 pt-4">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-gray-800">
              {formatBDT(item.price)}
            </span>
            {item.originalPrice && (
              <span className="text-sm text-gray-400 line-through">
                {formatBDT(item.originalPrice)}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              onAdd(item);
              setJustAdded(true);
            }}
            aria-label={`Add ${item.name} to cart`}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2",
              justAdded ? "bg-green-700" : "bg-red-600 hover:bg-red-700",
            )}
          >
            {justAdded ? (
              <Check className="h-4 w-4" aria-hidden />
            ) : (
              <Plus className="h-4 w-4" aria-hidden />
            )}
            {justAdded ? "Added" : "Add to Cart"}
          </button>
        </div>
      </div>
    </article>
  );
}

interface PopularFoodsSectionProps {
  items: FoodItem[];
  activeCategoryName?: string;
  query: string;
  onAdd: (item: FoodItem) => void;
  onReset: () => void;
}

export function PopularFoodsSection({
  items,
  activeCategoryName,
  query,
  onAdd,
  onReset,
}: PopularFoodsSectionProps) {
  const filtered = Boolean(activeCategoryName || query.trim());

  return (
    <section
      id="popular"
      className="mx-auto max-w-7xl scroll-mt-6 px-4 pt-14 sm:px-6 lg:px-8"
      aria-labelledby="popular-title"
    >
      <SectionHeader
        title={
          activeCategoryName
            ? `Popular ${activeCategoryName}`
            : "Popular right now"
        }
        subtitle={
          filtered
            ? `${items.length} ${items.length === 1 ? "dish" : "dishes"} found`
            : "Most-ordered dishes from our top kitchens."
        }
      />
      <h2 id="popular-title" className="sr-only">
        Popular food items
      </h2>

      {items.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
          <SearchX className="h-10 w-10 text-gray-400" aria-hidden />
          <p className="mt-3 font-semibold text-gray-800">
            No dishes match your search
          </p>
          <p className="mt-1 text-sm text-gray-600">
            Try a different keyword or clear your filters.
          </p>
          <button
            type="button"
            onClick={onReset}
            className="mt-5 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
          >
            Show all dishes
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => (
            <FoodCard key={item.id} item={item} onAdd={onAdd} />
          ))}
        </div>
      )}
    </section>
  );
}
