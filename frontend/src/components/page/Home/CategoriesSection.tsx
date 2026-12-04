"use client";

import {
  CupSoda,
  IceCreamCone,
  Pizza,
  Popcorn,
  Sandwich,
  Soup,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Category, CategoryIconKey } from "@/types/home";
import { SectionHeader } from "./SectionHeader";
import { cn } from "@/lib/format";

const ICONS: Record<CategoryIconKey, LucideIcon> = {
  biryani: Soup,
  burger: Sandwich,
  pizza: Pizza,
  snacks: Popcorn,
  dessert: IceCreamCone,
  drinks: CupSoda,
};

interface CategoriesSectionProps {
  categories: Category[];
  activeId: string | null;
  onSelect: (id: string | null) => void;
}

export function CategoriesSection({
  categories,
  activeId,
  onSelect,
}: CategoriesSectionProps) {
  return (
    <section
      className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8"
      aria-labelledby="categories-title"
    >
      <SectionHeader
        title="What are you craving?"
        subtitle="Pick a category to filter popular dishes."
        action={
          activeId && (
            <button
              type="button"
              onClick={() => onSelect(null)}
              className="text-sm font-semibold text-red-600 hover:text-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              Clear filter
            </button>
          )
        }
      />
      <h2 id="categories-title" className="sr-only">
        Food categories
      </h2>

      <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-6 lg:overflow-visible">
        {categories.map((cat) => {
          const Icon = ICONS[cat.iconKey];
          const active = cat.id === activeId;
          return (
            <button
              key={cat.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(active ? null : cat.id)}
              className={cn(
                "flex w-32 shrink-0 snap-start flex-col items-center gap-2 rounded-2xl border p-4 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 lg:w-auto",
                active
                  ? "border-red-500 bg-red-600 text-white shadow-md"
                  : "border-gray-200 bg-white text-gray-800 hover:border-red-400 hover:bg-red-50",
              )}
            >
              <span
                className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-full",
                  active ? "bg-white/20 text-white" : "bg-red-50 text-red-600",
                )}
              >
                <Icon className="h-6 w-6" aria-hidden />
              </span>
              <span className="font-semibold">{cat.name}</span>
              <span
                className={cn(
                  "text-xs",
                  active ? "text-red-50" : "text-gray-500",
                )}
              >
                {cat.tagline}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
