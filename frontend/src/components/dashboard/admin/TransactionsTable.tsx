"use client";

import type { AdminTransaction } from "@/lib/admin-api";

interface TransactionsTableProps {
  transactions: AdminTransaction[];
  loading: boolean;
}

export default function TransactionsTable({
  transactions,
  loading,
}: TransactionsTableProps) {
  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Loading transactions...
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        No transactions recorded yet.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
          <tr>
            <th className="px-4 py-3 font-semibold">Vendor</th>
            <th className="px-4 py-3 font-semibold">Subscription Plan</th>
            <th className="px-4 py-3 font-semibold">Amount</th>
            <th className="px-4 py-3 font-semibold">Payment Status</th>
            <th className="px-4 py-3 font-semibold">Transaction Date</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {transactions.map((tx) => (
            <tr key={tx._id} className="hover:bg-slate-50/70">
              <td className="px-4 py-3">
                <div className="font-medium text-slate-900">
                  {tx.vendor?.name || "N/A"}
                </div>
                {tx.vendor?.email ? (
                  <div className="text-xs text-slate-500">
                    {tx.vendor.email}
                  </div>
                ) : null}
              </td>
              <td className="px-4 py-3 text-slate-700">
                {tx.subscriptionPlan}
              </td>
              <td className="px-4 py-3 font-medium text-slate-900">
                ${Number(tx.amount || 0).toFixed(2)}
              </td>
              <td className="px-4 py-3">
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                    tx.paymentStatus === "paid"
                      ? "bg-emerald-100 text-emerald-700"
                      : tx.paymentStatus === "failed"
                        ? "bg-rose-100 text-rose-700"
                        : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {tx.paymentStatus}
                </span>
              </td>
              <td className="px-4 py-3 text-slate-600">
                {new Date(tx.transactionDate).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
