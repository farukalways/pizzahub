/* eslint-disable @next/next/no-img-element */
import { Star } from "lucide-react";
import type { Review } from "@/types/home";

export default function ReviewCard({ review }: { review: Review }) {
  return (
    <article className="flex h-full flex-col gap-4 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 dark:border-[#2E2E33] dark:bg-[#18181B]">
      <div className="flex gap-1" aria-label={`${review.rating} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`size-4 ${
              star <= review.rating
                ? "fill-[#F77F00] text-[#F77F00] dark:fill-[#FF9F1C] dark:text-[#FF9F1C]"
                : "text-[#E2E8F0] dark:text-[#2E2E33]"
            }`}
          />
        ))}
      </div>

      <p className="text-[#475569] dark:text-[#CBD5E1]">&ldquo;{review.comment}&rdquo;</p>

      {review.vendorReply && (
        <p className="rounded-lg bg-[#FFF1F2] p-3 text-sm text-[#475569] dark:bg-[#2A1518] dark:text-[#CBD5E1]">
          <span className="font-semibold">Restaurant reply:</span> {review.vendorReply}
        </p>
      )}

      <div className="mt-auto flex items-center gap-3">
        {review.customerAvatar ? (
          <img src={review.customerAvatar} alt="" loading="lazy" className="size-10 rounded-full object-cover" />
        ) : (
          <span className="flex size-10 items-center justify-center rounded-full bg-[#FFF1F2] font-semibold text-[#E63946] dark:bg-[#2A1518] dark:text-[#FF6B75]">
            {review.customerName.charAt(0)}
          </span>
        )}
        <span className="font-semibold text-[#18181B] dark:text-[#FAFAFA]">{review.customerName}</span>
      </div>
    </article>
  );
}
