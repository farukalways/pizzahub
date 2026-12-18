"use client";

import { useEffect, useState } from "react";
import MenuItemsTable from "@/components/dashboard/admin/MenuItemsTable";
import { adminApi, type AdminMenuItem } from "@/lib/admin-api";

export default function ManageMenuItemsPage() {
  const [items, setItems] = useState<AdminMenuItem[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        const data = await adminApi.getMenuItems({ search, status });
        if (cancelled) return;
        setItems(data.filter((item) => !item.isDeleted));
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
  }, [search, status]);

  const refreshItems = async () => {
    try {
      const data = await adminApi.getMenuItems({ search, status });
      setItems(data.filter((item) => !item.isDeleted));
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleReview = async (
    id: string,
    approvalStatus: "approved" | "rejected",
  ) => {
    setBusyId(id);
    setError(null);
    try {
      await adminApi.reviewMenuItem(id, approvalStatus);
      await refreshItems();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleActive = async (item: AdminMenuItem) => {
    setBusyId(item._id);
    setError(null);
    try {
      const currentPublished = Boolean(item.isPublished ?? item.isAvailable);
      await adminApi.setMenuItemStatus(item._id, !currentPublished);
      await refreshItems();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    setError(null);
    try {
      await adminApi.deleteMenuItem(id);
      await refreshItems();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Manage Menu Items</h1>
        <p className="text-sm text-slate-500">
          Review pending submissions, toggle published status, or remove items.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setLoading(true);
            setSearch(e.target.value);
          }}
          placeholder="Search menu item..."
          className="w-72 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-blue-500"
        />
        <select
          value={status}
          onChange={(e) => {
            setLoading(true);
            setStatus(e.target.value);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-blue-500"
        >
          <option value="">All Approval Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <MenuItemsTable
        items={items}
        loading={loading}
        busyId={busyId}
        onReview={handleReview}
        onToggleActive={handleToggleActive}
        onDelete={handleDelete}
      />
    </div>
  );
}
