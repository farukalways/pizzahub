"use client";

import type { AdminMenuItem } from "@/lib/admin-api";

interface MenuItemsTableProps {
  items: AdminMenuItem[];
  loading: boolean;
  busyId: string | null;
  onReview: (id: string, status: "approved" | "rejected") => void;
  onToggleActive: (item: AdminMenuItem) => void;
  onDelete: (id: string) => void;
}

export default function MenuItemsTable({
  items,
  loading,
  busyId,
  onReview,
  onToggleActive,
  onDelete,
}: MenuItemsTableProps) {
  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Loading menu items...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        No menu items found.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
          <tr>
            <th className="px-4 py-3 font-semibold">Item</th>
            <th className="px-4 py-3 font-semibold">Vendor</th>
            <th className="px-4 py-3 font-semibold">Price</th>
            <th className="px-4 py-3 font-semibold">Approval</th>
            <th className="px-4 py-3 font-semibold">Published</th>
            <th className="px-4 py-3 font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((item) => {
            const isBusy = busyId === item._id;
            const active = Boolean(item.isActive ?? item.isPublished);

            return (
              <tr key={item._id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-900">{item.title}</div>
                  {item.category ? (
                    <div className="text-xs text-slate-500">
                      {item.category}
                    </div>
                  ) : null}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  <div>{item.vendor?.name || "N/A"}</div>
                  {item.vendor?.email ? (
                    <div className="text-xs text-slate-400">
                      {item.vendor.email}
                    </div>
                  ) : null}
                </td>
                <td className="px-4 py-3 font-medium text-slate-800">
                  ${Number(item.price || 0).toFixed(2)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                      item.approvalStatus === "approved"
                        ? "bg-emerald-100 text-emerald-700"
                        : item.approvalStatus === "rejected"
                          ? "bg-rose-100 text-rose-700"
                          : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {item.approvalStatus}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-700">
                  {active ? "Active" : "Inactive"}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    {item.approvalStatus === "pending" && (
                      <>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onReview(item._id, "approved")}
                          className="rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-40"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onReview(item._id, "rejected")}
                          className="rounded-md bg-amber-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-amber-700 disabled:opacity-40"
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {item.approvalStatus === "approved" && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onToggleActive(item)}
                        className="rounded-md bg-blue-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-40"
                      >
                        {active ? "Deactivate" : "Activate"}
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onDelete(item._id)}
                      className="rounded-md bg-red-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-40"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
