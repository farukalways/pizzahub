import { Bike, Smartphone, Sparkles } from "lucide-react";
import { SectionHeader } from "./SectionHeader";

const FEATURES = [
  {
    icon: Bike,
    title: "Fast delivery",
    body: "Most orders arrive in 20 to 45 minutes, packed to stay hot.",
  },
  {
    icon: Sparkles,
    title: "Fresh and hygienic",
    body: "Vendors cook to order and follow our kitchen cleanliness checks.",
  },
  {
    icon: Smartphone,
    title: "Flexible payment",
    body: "Pay with Cash on Delivery or your preferred mobile banking app.",
  },
] as const;

export function WhyPirzahabSection() {
  return (
    <section
      className="mt-16 border-y border-gray-100 bg-white py-14"
      aria-labelledby="why-title"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          title="Why Pirzahab?"
          subtitle="Good food, handled with care from kitchen to door."
        />
        <h2 id="why-title" className="sr-only">
          Why Pirzahab
        </h2>
        <div className="grid gap-5 md:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <article
              key={title}
              className="rounded-2xl border border-gray-100 bg-gray-50 p-6"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <Icon className="h-6 w-6" aria-hidden />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-gray-800">
                {title}
              </h3>
              <p className="mt-1 text-gray-600">{body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
