"use client";

import { useEffect, useState } from "react";
import { isPremium, vendorApi, type VendorOverview } from "@/lib/vendor-api";
import {
  card,
  errorBox,
  heading,
  muted,
} from "@/components/dashboard/vendor/styles";

export default function VendorDashboardPage() {
  const [data, setData] = useState<VendorOverview | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    vendorApi
      .getOverview()
      .then(setData)
      .catch((err: Error) => setError(err.message));
  }, []);

  if (error) return <p className={errorBox}>{error}</p>;
  if (!data) return <p className={muted}>Loading overview...</p>;

  const stats = [
    { label: "Total Menu Items", value: data.totalMenuItems },
    { label: "Active Menu Items", value: data.activeMenuItems },
    { label: "Pending Orders", value: data.pendingOrders },
    { label: "Accepted Orders", value: data.acceptedOrders },
  ];

  return (
    <section className="space-y-4">
      <h1 className={`text-2xl font-bold ${heading}`}>Overview</h1>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className={`${card} p-5`}>
            <p className={`text-sm ${muted}`}>{stat.label}</p>
            <p className={`mt-2 text-3xl font-bold ${heading}`}>
              {stat.value ?? 0}
            </p>
          </div>
        ))}
      </div>

      <div className={`${card} p-5`}>
        <p className={`text-sm ${muted}`}>Current Subscription Plan</p>
        <p className="mt-2 text-2xl font-bold text-[#F77F00] dark:text-[#FF9F1C]">
          {isPremium(data.subscriptionPlan) ? "Premium" : "Free"}
        </p>
        <p className={`mt-1 text-sm ${muted}`}>
          {isPremium(data.subscriptionPlan)
            ? "Unlimited menu items"
            : "Maximum 3 active menu items"}
        </p>
      </div>
    </section>
  );
}
