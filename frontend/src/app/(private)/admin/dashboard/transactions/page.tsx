"use client";

import { useEffect, useState } from "react";
import TransactionsTable from "@/components/dashboard/admin/TransactionsTable";
import { adminApi, type AdminTransaction } from "@/lib/admin-api";

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminApi
      .getTransactions()
      .then(setTransactions)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Transactions</h1>
        <p className="text-sm text-slate-500">
          Read-only payment records. Editing or overriding payment status is
          disabled.
        </p>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <TransactionsTable transactions={transactions} loading={loading} />
    </div>
  );
}
