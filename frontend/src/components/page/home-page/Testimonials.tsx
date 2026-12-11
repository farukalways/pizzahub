import { getList } from "@/lib/api";
import type { Review } from "@/types/home";
import Reveal from "./Reveal";
import ReviewCard from "./ReviewCard";
import SectionHeading from "./SectionHeading";

export default async function Testimonials() {
  const reviews = await getList<Review>("/api/reviews/latest?limit=6");
  if (reviews.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <SectionHeading title="What Our Customers Say" subtitle="Real reviews from people who ordered with us." />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {reviews.map((review, index) => (
          <Reveal key={review._id} delay={(index % 3) * 0.08} className="h-full">
            <ReviewCard review={review} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
