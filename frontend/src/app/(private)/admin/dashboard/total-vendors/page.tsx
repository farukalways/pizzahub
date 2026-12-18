"use client";

import { useEffect, useState } from "react";
import UsersTable from "@/components/dashboard/admin/UsersTable";
import { adminApi, type AdminUser } from "@/lib/admin-api";

export default function TotalVendorsPage() {
  const [vendors, setVendors] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        const data = await adminApi.getUsers({ search, role: "vendor" });
        if (cancelled) return;
        setVendors(data);
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setError((err as Error).message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search]);

  const refreshVendors = async () => {
    try {
      const data = await adminApi.getUsers({ search, role: "vendor" });
      setVendors(data);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleToggleBlock = async (vendor: AdminUser) => {
    setBusyId(vendor._id);
    setError(null);
    try {
      const nextBlocked = !Boolean(
        vendor.isBlocked || vendor.status === "blocked",
      );
      await adminApi.setUserBlocked(vendor._id, nextBlocked);
      await refreshVendors();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Total Vendors</h1>
          <p className="text-sm text-slate-500">
            Vendor accounts and moderation status ({vendors.length} shown).
          </p>
        </div>
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setLoading(true);
            setSearch(e.target.value);
          }}
          placeholder="Search vendor name or email..."
          className="w-72 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-blue-500"
        />
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <UsersTable
        users={vendors}
        loading={loading}
        busyId={busyId}
        onToggleBlock={handleToggleBlock}
        hideRoleColumn
      />
    </div>
  );
}
