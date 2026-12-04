import { Star } from "lucide-react";
import { cn } from "@/lib/format";

export function RatingBadge({
  rating,
  reviewCount,
  className,
}: {
  rating: number;
  reviewCount?: number;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1 text-sm", className)}>
      <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden />
      <span className="font-semibold text-gray-800">{rating.toFixed(1)}</span>
      {reviewCount !== undefined && (
        <span className="text-gray-500">({reviewCount})</span>
      )}
      <span className="sr-only">out of 5 stars</span>
    </span>
  );
}

export function StarRow({ rating }: { rating: number }) {
  return (
    <div
      className="flex items-center gap-0.5"
      role="img"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={cn(
            "h-4 w-4",
            n <= rating
              ? "fill-amber-400 text-amber-400"
              : "fill-gray-200 text-gray-200",
          )}
          aria-hidden
        />
      ))}
    </div>
  );
}
