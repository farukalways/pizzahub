"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Percent, Truck } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Offer, OfferIconKey } from "@/types/home";
import { cn } from "@/lib/format";

const ICONS: Record<OfferIconKey, LucideIcon> = {
  percent: Percent,
  truck: Truck,
};

function OfferCard({ offer }: { offer: Offer }) {
  const [copied, setCopied] = useState(false);
  const Icon = ICONS[offer.iconKey];
  const primary = offer.tone === "primary";

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(t);
  }, [copied]);

  const copyCode = async () => {
    if (!offer.code) return;
    try {
      await navigator.clipboard.writeText(offer.code);
      setCopied(true);
    } catch {
      /* clipboard unavailable: the code stays visible for manual copy */
    }
  };

  return (
    <article
      className={cn(
        "flex flex-col justify-between gap-6 rounded-2xl p-6 text-white sm:p-8",
        primary ? "bg-red-600" : "bg-gray-900",
      )}
    >
      <div className="flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15">
          <Icon className="h-6 w-6" aria-hidden />
        </span>
        <div>
          <h3 className="text-xl font-bold sm:text-2xl">{offer.title}</h3>
          <p className={cn("mt-1", primary ? "text-red-50" : "text-gray-300")}>
            {offer.description}
          </p>
        </div>
      </div>

      {offer.code && (
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-lg border border-dashed border-white/60 px-4 py-2 font-mono text-lg font-bold tracking-wider">
            {offer.code}
          </span>
          <button
            type="button"
            onClick={copyCode}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-red-600"
          >
            {copied ? (
              <Check className="h-4 w-4" aria-hidden />
            ) : (
              <Copy className="h-4 w-4" aria-hidden />
            )}
            {copied ? "Copied" : "Copy code"}
          </button>
        </div>
      )}

      <ul
        className={cn(
          "space-y-1 text-sm",
          primary ? "text-red-50" : "text-gray-300",
        )}
      >
        {offer.terms.map((term) => (
          <li key={term} className="flex gap-2">
            <span aria-hidden>•</span>
            <span>{term}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}

export function OffersSection({ offers }: { offers: Offer[] }) {
  return (
    <section
      className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8"
      aria-label="Current offers"
    >
      <div className="grid gap-4 md:grid-cols-2 md:gap-6">
        {offers.map((offer) => (
          <OfferCard key={offer.id} offer={offer} />
        ))}
      </div>
    </section>
  );
}
