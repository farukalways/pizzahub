"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getOverview, type Overview } from "@/services/customer";

export default function CustomerOverview() {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getOverview()
      .then((d) => active && setData(d))
      .catch((e: Error) => active && setError(e.message));
    return () => {
      active = false;
    };
  }, []);

  const stats = [
    { label: "Total orders", value: data?.total },
    { label: "Pending", value: data?.pending },
    { label: "Accepted", value: data?.accepted },
    { label: "Rejected", value: data?.rejected },
  ];

  if (error)
    return (
      <p role="alert" className="rounded-md bg-red-50 p-4 text-sm text-red-800">
        {error}
      </p>
    );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Your orders at a glance</h2>
        <p className="mt-1 text-sm text-neutral-600">
          Track what you have ordered and what vendors have confirmed.
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-lg border border-neutral-200 bg-white p-4"
          >
            <dt className="text-sm text-neutral-600">{s.label}</dt>
            <dd className="mt-1 text-3xl font-semibold tabular-nums">
              {s.value ?? "–"}
            </dd>
          </div>
        ))}
      </dl>

      {data && data.total === 0 && (
        <div className="rounded-lg border border-dashed border-neutral-300 bg-white p-8 text-center">
          <p className="font-medium">No orders yet</p>
          <p className="mt-1 text-sm text-neutral-600">
            Pick something from the menu to place your first order.
          </p>
          <Link
            href="/browse-menu"
            className="mt-4 inline-block rounded-md bg-[#1E3A2B] px-4 py-2 text-sm font-medium text-white hover:bg-[#16301F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A2B]"
          >
            Browse menu
          </Link>
        </div>
      )}
    </div>
  );
}
