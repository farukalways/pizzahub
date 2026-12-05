import { Star } from "lucide-react";
import { cn } from "@/lib/format";
import type { FoodBadge, FoodItem } from "@/types/menu";

// Same badge colours as the home page "Popular right now" section
export const BADGE_STYLES: Record<FoodBadge, string> = {
  "Best Seller": "bg-red-600 text-white",
  Hot: "bg-red-50 text-red-700 border border-red-200",
  New: "bg-green-50 text-green-700 border border-green-200",
  Combo: "bg-amber-50 text-amber-800 border border-amber-200",
  "Top Rated": "bg-gray-900 text-white",
};

export const discountOf = (item: Pick<FoodItem, "price" | "originalPrice">) =>
  item.originalPrice
    ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
    : 0;

export function Badge({
  badge,
  className,
}: {
  badge: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "rounded-full px-2.5 py-1 text-xs font-semibold",
        BADGE_STYLES[badge as FoodBadge] ?? "bg-gray-100 text-gray-700",
        className,
      )}
    >
      {badge}
    </span>
  );
}

/** Small rating pill. Hidden when there are no reviews yet. Swap for your own <RatingBadge /> if you prefer. */
export function RatingPill({
  rating,
  reviewCount,
}: {
  rating?: number;
  reviewCount?: number;
}) {
  if (!reviewCount || rating === undefined) return null;
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-green-50 px-2 py-0.5 text-sm font-semibold text-green-700">
      <Star className="h-3.5 w-3.5 fill-current" aria-hidden />
      {rating.toFixed(1)}
      <span className="font-normal text-gray-500">({reviewCount})</span>
    </span>
  );
}
