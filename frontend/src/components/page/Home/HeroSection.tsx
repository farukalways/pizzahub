"use client";

import type { FormEvent } from "react";
import { Clock, Search, ShieldCheck } from "lucide-react";
import { FoodImage } from "./FoodImage";
import { HERO_IMAGE } from "@/data/home-mock";

interface HeroSectionProps {
  query: string;
  onQueryChange: (value: string) => void;
  onSearch: () => void;
  quickTerms: string[];
}

export function HeroSection({
  query,
  onQueryChange,
  onSearch,
  quickTerms,
}: HeroSectionProps) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearch();
  };

  return (
    <section className="bg-red-600" aria-labelledby="hero-title">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:px-8 lg:py-20">
        <div>
          <h1
            id="hero-title"
            className="text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl"
          >
            Hungry? Your favourite food, delivered hot.
          </h1>
          <p className="mt-4 max-w-lg text-base text-red-50 sm:text-lg">
            Order biryani, burgers, pizza and more from trusted local kitchens.
            Pay with cash or mobile banking.
          </p>

          <form onSubmit={handleSubmit} role="search" className="mt-8">
            <label htmlFor="hero-search" className="sr-only">
              Search dishes or vendors
            </label>
            <div className="flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-lg sm:flex-row sm:items-center">
              <div className="flex flex-1 items-center gap-2 px-3">
                <Search
                  className="h-5 w-5 shrink-0 text-gray-400"
                  aria-hidden
                />
                <input
                  id="hero-search"
                  type="search"
                  value={query}
                  onChange={(e) => onQueryChange(e.target.value)}
                  placeholder="Search for kacchi, burger, Cafe Aroma…"
                  className="w-full bg-transparent py-3 text-gray-800 placeholder:text-gray-400 focus:outline-none"
                  autoComplete="off"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-red-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
              >
                Search
              </button>
            </div>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-sm text-red-50">Popular:</span>
            {quickTerms.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  onQueryChange(term);
                  onSearch();
                }}
                className="rounded-full border border-white/40 px-3 py-1 text-sm text-white transition-colors hover:bg-white hover:text-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                {term}
              </button>
            ))}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md md:max-w-none">
          <div className="group rounded-[2rem] bg-white/10 p-3">
            <FoodImage
              src={HERO_IMAGE}
              alt="A plate of Kacchi Biryani"
              priority
              sizes="(min-width:768px) 50vw, 100vw"
              className="aspect-[5/4] w-full rounded-[1.5rem]"
            />
          </div>
          <div className="absolute -bottom-4 left-4 flex items-center gap-3 rounded-xl bg-white px-4 py-3 shadow-lg">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Clock className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <p className="text-sm font-semibold text-gray-800">
                Avg. 30 min delivery
              </p>
              <p className="text-xs text-gray-500">Across top vendors</p>
            </div>
          </div>
          <div className="absolute -top-3 right-4 hidden items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-lg sm:flex">
            <ShieldCheck className="h-4 w-4 text-green-700" aria-hidden />
            <span className="text-xs font-medium text-gray-700">
              Hygienic kitchens
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
