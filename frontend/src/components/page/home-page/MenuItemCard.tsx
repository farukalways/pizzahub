/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { MapPin, Star, Store } from "lucide-react";
import type { MenuItem } from "@/types/home";

export default function MenuItemCard({ item }: { item: MenuItem }) {
  const address = item.vendor?.address;
  const location = [address?.area, address?.city].filter(Boolean).join(", ");
  const isPremium = item.vendor?.subscription?.plan === "premium";

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] dark:border-[#2E2E33] dark:bg-[#18181B]">
      <div className="relative aspect-[4/3] bg-[#FFF1F2] dark:bg-[#2A1518]">
        <img src={item.imageUrl} alt={item.name} loading="lazy" className="size-full object-cover" />
        {isPremium && (
          <span className="absolute left-3 top-3 rounded-full bg-[#F77F00] px-3 py-1 text-xs font-semibold text-[#FFFFFF]">
            Premium
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between text-xs">
          <span className="rounded-full bg-[#FFF1F2] px-2 py-1 font-medium text-[#E63946] dark:bg-[#2A1518] dark:text-[#FF6B75]">
            {item.categoryName}
          </span>
          {!!item.rating?.totalReviews && (
            <span className="flex items-center gap-1 text-[#64748B] dark:text-[#94A3B8]">
              <Star className="size-4 fill-[#F77F00] text-[#F77F00] dark:fill-[#FF9F1C] dark:text-[#FF9F1C]" />
              {item.rating.average.toFixed(1)} ({item.rating.totalReviews})
            </span>
          )}
        </div>

        <h3 className="text-lg font-semibold text-[#18181B] dark:text-[#FAFAFA]">{item.name}</h3>

        <p className="flex items-center gap-2 text-sm text-[#475569] dark:text-[#CBD5E1]">
          {item.vendor?.logoUrl ? (
            <img src={item.vendor.logoUrl} alt="" className="size-5 rounded-full object-cover" />
          ) : (
            <Store className="size-4" />
          )}
          {item.vendorName}
        </p>

        {location && (
          <p className="flex items-center gap-2 text-sm text-[#64748B] dark:text-[#94A3B8]">
            <MapPin className="size-4" />
            {location}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="text-lg font-bold text-[#E63946] dark:text-[#FF6B75]">৳{item.basePrice}</span>
          <Link
            href={`/menu/${item._id}`}
            className="rounded-lg bg-[#E63946] px-4 py-2 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#D62839]"
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
