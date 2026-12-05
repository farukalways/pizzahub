"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Clock, MapPin } from "lucide-react";
import { authClient } from "@/lib/authClient";
import { formatBDT, labelize } from "@/lib/format";
import type { FoodItem } from "@/types/menu";
import { Badge, RatingPill, discountOf } from "./menuUi";

export default function MenuCard({ item }: { item: FoodItem }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const href = `/menu/${item.id}`;
  const discount = discountOf(item);

  // Logged-out visitors are sent to Sign In instead of the details page
  function onClick(e: React.MouseEvent) {
    if (!session && !isPending) {
      e.preventDefault();
      router.push(`/login?redirect=${encodeURIComponent(href)}`);
    }
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition-shadow hover:shadow-lg">
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.image}
          alt={item.name}
          loading="lazy"
          className="aspect-4/3 w-full object-cover"
        />
        {item.badge && (
          <Badge badge={item.badge} className="absolute left-3 top-3" />
        )}
        {discount > 0 && (
          <span className="absolute right-3 top-3 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-red-700 shadow-sm">
            {discount}% off
          </span>
        )}
        {item.vendorInfo.plan === "premium" && (
          <span className="absolute bottom-3 left-3 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
            ★ Featured
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 min-h-12 font-semibold text-gray-800">
          {item.name}
        </h3>
        <p className="mt-0.5 text-sm text-gray-500">{item.vendorName}</p>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-500">
          <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
            {labelize(item.categoryId)}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-4 w-4 text-gray-400" aria-hidden />{" "}
            {item.location}
          </span>
        </div>

        <div className="mb-4 mt-3 flex items-center justify-between">
          <RatingPill rating={item.rating} reviewCount={item.reviewCount} />
          <span className="ml-auto inline-flex items-center gap-1 text-sm text-gray-600">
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
          <Link
            href={href}
            onClick={onClick}
            className="inline-flex items-center rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
