"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getVendorOverview } from "@/services/vendor";
import {
  FREE_PLAN_LIMIT,
  type VendorOverview as Overview,
} from "@/types/vendor";

export default function VendorOverview() {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getVendorOverview()
      .then((d) => active && setData(d))
      .catch((e: Error) => active && setError(e.message));
    return () => {
      active = false;
    };
  }, []);

  if (error)
    return (
      <p role="alert" className="rounded-md bg-red-50 p-4 text-sm text-red-800">
        {error}
      </p>
    );

  const stats = [
    { label: "Total menu items", value: data?.totalItems },
    {
      label: "Active menu items",
      value: data?.activeItems,
      hint:
        data?.plan === "free"
          ? `of ${FREE_PLAN_LIMIT} on Free plan`
          : "Unlimited",
    },
    { label: "Pending orders", value: data?.pendingOrders },
    { label: "Accepted orders", value: data?.acceptedOrders },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Vendor overview</h2>
        <p className="mt-1 text-sm text-neutral-600">
          Your menu, orders and plan at a glance.
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-lg border border-neutral-200 bg-white p-4"
          >
            <dt className="text-sm text-neutral-600">{s.label}</dt>
            <dd className="mt-1 text-3xl font-semibold tabular-nums">
              {s.value ?? "–"}
            </dd>
            {s.hint && (
              <p className="mt-1 text-xs text-neutral-500">{s.hint}</p>
            )}
          </div>
        ))}

        <div className="col-span-2 rounded-lg border border-neutral-200 bg-white p-4 lg:col-span-1">
          <dt className="text-sm text-neutral-600">Current plan</dt>
          <dd className="mt-1 text-3xl font-semibold capitalize">
            {data?.plan ?? "–"}
          </dd>
          {data?.plan === "free" && (
            <Link
              href="/dashboard/vendor/subscription"
              className="mt-2 inline-block text-sm font-medium text-[#1E3A2B] underline"
            >
              Upgrade to Premium
            </Link>
          )}
          {data?.plan === "premium" && (
            <p className="mt-1 text-xs text-neutral-500">
              Premium vendor badge active
            </p>
          )}
        </div>
      </dl>
    </div>
  );
}
