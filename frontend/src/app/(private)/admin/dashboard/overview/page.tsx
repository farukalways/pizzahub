"use client";

import { useEffect, useState } from "react";
import StatCard from "@/components/dashboard/admin/StatCard";
import { adminApi, type OverviewStats } from "@/lib/admin-api";

export default function OverviewPage() {
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminApi
      .getOverview()
      .then(setStats)
      .catch((err: Error) => setError(err.message));
  }, []);

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {error}
      </div>
    );
  }

  if (!stats) {
    return <p className="text-sm text-slate-500">Loading overview...</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Overview</h1>
        <p className="text-sm text-slate-500">
          Platform-wide users, vendors, menu items, and transactions.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total Registered Users" value={stats.totalUsers} />
        <StatCard label="Total Vendors" value={stats.totalVendors} />
        <StatCard label="Total Customers" value={stats.totalCustomers} />
        <StatCard label="Total Menu Items" value={stats.totalMenuItems} />
        <StatCard
          label="Pending Menu Items"
          value={stats.pendingMenuItems}
          hint="Awaiting approval"
        />
        <StatCard label="Total Transactions" value={stats.totalTransactions} />
      </div>
    </div>
  );
}
