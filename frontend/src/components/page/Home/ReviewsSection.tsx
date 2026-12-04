import Image from "next/image";
import { Quote } from "lucide-react";
import type { Review } from "@/types/home";
import { StarRow } from "./Rating";
import { SectionHeader } from "./SectionHeader";
import { getInitials } from "@/lib/format";

export function ReviewsSection({ reviews }: { reviews: Review[] }) {
  return (
    <section
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
      aria-labelledby="reviews-title"
    >
      <SectionHeader
        title="What customers say"
        subtitle="Real feedback from recent orders."
      />
      <h2 id="reviews-title" className="sr-only">
        Customer reviews
      </h2>

      <div className="grid gap-5 md:grid-cols-3">
        {reviews.map((r) => (
          <figure
            key={r.id}
            className="flex flex-col rounded-2xl border border-gray-200 bg-white p-6"
          >
            <div className="flex items-center justify-between">
              <StarRow rating={r.rating} />
              <Quote className="h-5 w-5 text-red-200" aria-hidden />
            </div>

            <blockquote className="mt-4 flex-1 text-gray-700">
              {r.text}
            </blockquote>

            <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              Ordered: <span className="font-medium">{r.orderedItem}</span>
            </p>

            <figcaption className="mt-4 flex items-center gap-3">
              {r.avatarUrl ? (
                <Image
                  src={r.avatarUrl}
                  alt=""
                  width={40}
                  height={40}
                  className="h-10 w-10 rounded-full object-cover"
                />
              ) : (
                <span
                  aria-hidden
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-sm font-semibold text-red-700"
                >
                  {getInitials(r.customerName)}
                </span>
              )}
              <div>
                <p className="text-sm font-semibold text-gray-800">
                  {r.customerName}
                </p>
                <p className="text-xs text-gray-500">
                  {r.vendorName} · {r.timeAgo}
                </p>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
