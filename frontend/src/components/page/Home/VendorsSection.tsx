import { Clock, Wallet } from "lucide-react";
import type { Vendor } from "@/types/home";
import { FoodImage } from "./FoodImage";
import { RatingBadge } from "./Rating";
import { SectionHeader } from "./SectionHeader";
import { formatBDT } from "@/lib/format";

export function VendorsSection({ vendors }: { vendors: Vendor[] }) {
  if (vendors.length === 0) return null;

  return (
    <section
      className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8"
      aria-labelledby="vendors-title"
    >
      <SectionHeader
        title="Top rated vendors"
        subtitle="Kitchens our customers keep coming back to."
      />
      <h2 id="vendors-title" className="sr-only">
        Top rated vendors
      </h2>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {vendors.map((v) => (
          <article
            key={v.id}
            className="group overflow-hidden rounded-2xl border border-gray-200 bg-white transition-shadow hover:shadow-lg"
          >
            <FoodImage
              src={v.image}
              alt={`${v.name} preview`}
              className="aspect-[16/10] w-full"
            />
            <div className="p-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-gray-800">{v.name}</h3>
                <RatingBadge rating={v.rating} />
              </div>
              <p className="mt-0.5 text-xs text-gray-500">
                {v.reviewCount} reviews
              </p>

              <ul className="mt-3 flex flex-wrap gap-1.5">
                {v.cuisines.map((c) => (
                  <li
                    key={c}
                    className="rounded-full border border-gray-200 bg-gray-50 px-2.5 py-0.5 text-xs text-gray-600"
                  >
                    {c}
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 text-sm text-gray-600">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-4 w-4 text-gray-400" aria-hidden />
                  {v.deliveryTime}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Wallet className="h-4 w-4 text-gray-400" aria-hidden />
                  Min {formatBDT(v.minOrder)}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
