"use client";

import { useCallback, useMemo, useState } from "react";
import {
  categories,
  foodItems,
  offers,
  reviews,
  vendors,
} from "@/data/home-mock";
import { useCart } from "@/hooks/useCart";
import { CartSummary } from "./CartSummary";
import { CategoriesSection } from "./CategoriesSection";
import { HeroSection } from "./HeroSection";
import { OffersSection } from "./OffersSection";
import { PopularFoodsSection } from "./PopularFoodsSection";
import { ReviewsSection } from "./ReviewsSection";
import { VendorsSection } from "./VendorsSection";
import { WhyPirzahabSection } from "./WhyPirzahabSection";

const QUICK_TERMS = ["Biryani", "Burger", "Pizza", "Coffee"];

export function HomeBody() {
  const [query, setQuery] = useState("");
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const cart = useCart();

  const q = query.trim().toLowerCase();

  const visibleFoods = useMemo(
    () =>
      foodItems.filter((f) => {
        if (activeCategoryId && f.categoryId !== activeCategoryId) return false;
        if (!q) return true;
        const categoryName =
          categories.find((c) => c.id === f.categoryId)?.name ?? "";
        return [f.name, f.vendorName, categoryName].some((s) =>
          s.toLowerCase().includes(q),
        );
      }),
    [q, activeCategoryId],
  );

  const visibleVendors = useMemo(
    () =>
      vendors.filter(
        (v) =>
          !q ||
          v.name.toLowerCase().includes(q) ||
          v.cuisines.some((c) => c.toLowerCase().includes(q)),
      ),
    [q],
  );

  const scrollToResults = useCallback(() => {
    document
      .getElementById("popular")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const resetFilters = useCallback(() => {
    setQuery("");
    setActiveCategoryId(null);
  }, []);

  return (
    <main className="bg-gray-50 text-gray-800">
      <HeroSection
        query={query}
        onQueryChange={setQuery}
        onSearch={scrollToResults}
        quickTerms={QUICK_TERMS}
      />
      <CategoriesSection
        categories={categories}
        activeId={activeCategoryId}
        onSelect={setActiveCategoryId}
      />
      <OffersSection offers={offers} />
      <PopularFoodsSection
        items={visibleFoods}
        activeCategoryName={
          categories.find((c) => c.id === activeCategoryId)?.name
        }
        query={query}
        onAdd={cart.addItem}
        onReset={resetFilters}
      />
      <VendorsSection vendors={visibleVendors} />
      <WhyPirzahabSection />
      <ReviewsSection reviews={reviews} />
      <CartSummary cart={cart} />
    </main>
  );
}
