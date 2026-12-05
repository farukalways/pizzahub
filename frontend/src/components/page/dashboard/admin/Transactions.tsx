"use client";

import { useEffect, useState } from "react";
import { getTransactions } from "@/services/admin";
import { fmtDate, fmtPrice } from "@/lib/format";
import type { PaymentStatus, Transaction } from "@/types/admin";

const STYLE: Record<PaymentStatus, string> = {
  paid: "bg-emerald-100 text-emerald-900",
  pending: "bg-amber-100 text-amber-900",
  failed: "bg-red-100 text-red-900",
};

/** Read-only on purpose: admins can view payments but never edit them. */
export default function Transactions() {
  const [list, setList] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState("all");

  useEffect(() => {
    let active = true;
    getTransactions({ status })
      .then((l) => {
        if (!active) return;
        setList(l);
        setError(null);
      })
      .catch((e: Error) => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [status]);

  const paidTotal = list
    .filter((t) => t.status === "paid")
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Transactions</h2>
          <p className="mt-1 text-sm text-neutral-600">
            Payment records are read-only and are recorded automatically after
            verified Stripe payments.
          </p>
        </div>
        <select
          aria-label="Filter by payment status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm capitalize focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1E3A2B]"
        >
          <option value="all">All payments</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-md bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-neutral-600">Loading transactions…</p>
      ) : list.length === 0 ? (
        <p className="rounded-lg border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-600">
          No transactions found.
        </p>
      ) : (
        <>
          <p className="text-sm text-neutral-700">
            Total paid in this view:{" "}
            <strong className="tabular-nums">{fmtPrice(paidTotal)}</strong>
          </p>
          <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="border-b border-neutral-200 bg-neutral-50 text-neutral-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Vendor</th>
                  <th className="px-4 py-3 font-medium">Plan</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Payment status</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {list.map((t) => (
                  <tr key={t._id}>
                    <td className="px-4 py-3">
                      <p className="font-medium">{t.vendorName}</p>
                      <p className="text-xs text-neutral-500">
                        {t.vendorEmail}
                      </p>
                    </td>
                    <td className="px-4 py-3 capitalize">{t.plan}</td>
                    <td className="px-4 py-3 tabular-nums">
                      {fmtPrice(t.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${STYLE[t.status]}`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">{fmtDate(t.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
