"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getAdminOverview } from "@/services/admin";
import type { AdminOverview as Overview } from "@/types/admin";

export default function AdminOverview() {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getAdminOverview()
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
    { label: "Registered users", value: data?.totalUsers },
    { label: "Vendors", value: data?.totalVendors },
    { label: "Customers", value: data?.totalCustomers },
    { label: "Menu items", value: data?.totalMenuItems },
    { label: "Pending menu items", value: data?.pendingMenuItems, link: true },
    { label: "Transactions", value: data?.totalTransactions },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Admin overview</h2>
        <p className="mt-1 text-sm text-neutral-600">
          Platform activity at a glance.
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
            {s.link && !!s.value && (
              <Link
                href="/dashboard/admin?tab=menu-items"
                className="mt-1 inline-block text-sm font-medium text-[#1E3A2B] underline"
              >
                Review now
              </Link>
            )}
          </div>
        ))}
      </dl>
    </div>
  );
}
