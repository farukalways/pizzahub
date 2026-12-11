/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Pizza } from "lucide-react";
import { getList } from "@/lib/api";
import type { Category } from "@/types/home";
import EmptyState from "./EmptyState";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

export default async function CategorySection() {
  const categories = await getList<Category>("/api/categories");

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <SectionHeading title="Pizza Categories" subtitle="Pick a category and find what you are craving." />

      {categories.length === 0 ? (
        <EmptyState message="No categories available right now." />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((category, index) => (
            <Reveal key={category._id} delay={index * 0.05}>
              <Link
                href={`/menu?category=${category.slug}`}
                className="flex h-full flex-col items-center gap-3 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 text-center transition-colors hover:border-[#E63946] dark:border-[#2E2E33] dark:bg-[#18181B] dark:hover:border-[#FF6B75]"
              >
                <span className="flex size-16 items-center justify-center overflow-hidden rounded-full bg-[#FFF1F2] dark:bg-[#2A1518]">
                  {category.imageUrl ? (
                    <img src={category.imageUrl} alt="" loading="lazy" className="size-full object-cover" />
                  ) : (
                    <Pizza className="size-8 text-[#E63946] dark:text-[#FF6B75]" />
                  )}
                </span>
                <span className="text-sm font-semibold text-[#18181B] dark:text-[#FAFAFA]">{category.name}</span>
              </Link>
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}
