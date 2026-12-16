"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { fetchMyOrders, type CustomerOrder } from "@/lib/customer-order-api";

export default function CustomerOverviewPage() {
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadOrders() {
      setLoading(true);
      setError("");
      try {
        const data = await fetchMyOrders();
        if (active) setOrders(data);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load overview",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadOrders();
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    return {
      total: orders.length,
      pending: orders.filter((o) => o.status === "pending").length,
      accepted: orders.filter((o) => o.status === "accepted").length,
      rejected: orders.filter((o) => o.status === "rejected").length,
    };
  }, [orders]);

  if (loading) {
    return (
      <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white" />
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Order Overview</h2>
            <p className="text-xs text-slate-500">
              Summary of your total, pending, accepted, and rejected orders.
            </p>
          </div>
          <Link
            href="/customer/dashboard/my-orders"
            className="text-xs font-semibold text-[#E63946] hover:underline"
          >
            View All Orders →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-6 py-3.5">Metric</th>
                <th className="px-6 py-3.5">Description</th>
                <th className="px-6 py-3.5 text-right">Count</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-800">
              <tr>
                <td className="px-6 py-4 font-semibold">Total Orders</td>
                <td className="px-6 py-4 text-slate-600">
                  All orders placed from your account
                </td>
                <td className="px-6 py-4 text-right font-bold text-slate-900">
                  {stats.total}
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 font-semibold">Pending Orders</td>
                <td className="px-6 py-4 text-slate-600">
                  Awaiting vendor confirmation (eligible to cancel)
                </td>
                <td className="px-6 py-4 text-right font-bold text-amber-700">
                  {stats.pending}
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 font-semibold">Accepted Orders</td>
                <td className="px-6 py-4 text-slate-600">
                  Confirmed and being prepared by the vendor
                </td>
                <td className="px-6 py-4 text-right font-bold text-emerald-700">
                  {stats.accepted}
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 font-semibold">Rejected Orders</td>
                <td className="px-6 py-4 text-slate-600">
                  Declined by the vendor
                </td>
                <td className="px-6 py-4 text-right font-bold text-rose-700">
                  {stats.rejected}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
