"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { isPremium, vendorApi, type VendorOverview } from "@/lib/vendor-api";
import {
  btnPrimary,
  card,
  errorBox,
  heading,
  muted,
} from "@/components/dashboard/vendor/styles";

const PREMIUM_BENEFITS = [
  "Unlimited active items",
  "Premium vendor badge",
  "Featured menu placement",
  "All Free features",
];

export default function VendorDashboardPage() {
  const [data, setData] = useState<VendorOverview | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    vendorApi
      .getOverview()
      .then((res) => {
        if (!active) return;
        const payload =
          res && typeof res === "object" && "data" in res && res.data
            ? (res.data as VendorOverview)
            : (res as VendorOverview);
        setData(payload);
        setError("");
      })
      .catch((err: Error) => {
        if (!active) return;
        setError(err.message);
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (error) return <p className={errorBox}>{error}</p>;
  if (loading || !data) return <p className={muted}>Loading overview...</p>;

  const premium = isPremium(data.subscriptionPlan);

  const stats = [
    { label: "Total Menu Items", value: data.totalMenuItems },
    { label: "Active Menu Items", value: data.activeMenuItems },
    { label: "Pending Orders", value: data.pendingOrders },
    { label: "Accepted Orders", value: data.acceptedOrders },
  ];

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={`text-2xl font-bold ${heading}`}>Overview</h1>
        {premium && (
          <span className="rounded-full bg-[#F77F00]/15 px-3 py-1 text-xs font-bold text-[#F77F00] dark:text-[#FF9F1C]">
            Premium Vendor Badge
          </span>
        )}
      </div>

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
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <p className={`text-sm ${muted}`}>Current Subscription Plan</p>
            <p className="mt-2 text-2xl font-bold text-[#F77F00] dark:text-[#FF9F1C]">
              {premium ? "Premium" : "Free"}
            </p>
            <p className={`mt-1 text-sm ${muted}`}>
              {premium
                ? "Unlimited active menu items enabled"
                : "Maximum 3 active menu items"}
            </p>
          </div>

          {!premium && (
            <Link href="/vendor/subscription" className={btnPrimary}>
              Upgrade to Premium
            </Link>
          )}
        </div>

        <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
          <p
            className={`text-xs font-semibold uppercase tracking-wider ${muted}`}
          >
            Premium Plan Benefits
          </p>
          <ul className="mt-2.5 grid gap-2 text-sm sm:grid-cols-2">
            {PREMIUM_BENEFITS.map((benefit) => (
              <li
                key={benefit}
                className={`flex items-center gap-2 ${heading}`}
              >
                <span className="font-bold text-[#F77F00] dark:text-[#FF9F1C]">
                  ✓
                </span>
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
