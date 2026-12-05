"use client";

import { useEffect, useState } from "react";
import {
  deleteMenuItem,
  getAdminMenuItems,
  setItemStatus,
} from "@/services/admin";
import { fmtDate, fmtPrice } from "@/lib/format";
import type { AdminMenuItem, ReviewStatus } from "@/types/admin";
import { CATEGORIES, isPublic } from "@/types/vendor";
import Modal from "../shared/Modal";
import ApprovalBadge from "../vandor/ApprovalBadge";

const input =
  "rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1E3A2B]";

// Pending items first, so the review queue is on top
const ORDER = { pending: 0, approved: 1, rejected: 2 } as const;

export default function ManageMenuItems() {
  const [items, setItems] = useState<AdminMenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [viewing, setViewing] = useState<AdminMenuItem | null>(null);
  const [notice, setNotice] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    const t = setTimeout(
      () => {
        getAdminMenuItems({ search, status, category })
          .then((l) => {
            if (!active) return;
            setItems(l);
            setError(null);
          })
          .catch((e: Error) => active && setError(e.message))
          .finally(() => active && setLoading(false));
      },
      search ? 300 : 0,
    );
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [search, status, category]);

  async function review(item: AdminMenuItem, next: ReviewStatus) {
    const msg =
      next === "approved"
        ? `Approve "${item.name}"? It will appear on Browse Menu (when available).`
        : `Reject "${item.name}"? It will be hidden from customers.`;
    if (!window.confirm(msg)) return;
    setBusyId(item._id);
    setNotice(null);
    try {
      await setItemStatus(item._id, next);
      setItems((prev) =>
        prev.map((i) =>
          i._id === item._id ? { ...i, approvalStatus: next } : i,
        ),
      );
      setNotice({ type: "ok", text: `"${item.name}" ${next}.` });
    } catch (e) {
      setNotice({ type: "error", text: (e as Error).message });
    } finally {
      setBusyId(null);
    }
  }

  async function remove(item: AdminMenuItem) {
    if (
      !window.confirm(
        `Permanently delete "${item.name}"? This can't be undone.`,
      )
    )
      return;
    setBusyId(item._id);
    setNotice(null);
    try {
      await deleteMenuItem(item._id);
      setItems((prev) => prev.filter((i) => i._id !== item._id));
      setNotice({ type: "ok", text: "Menu item deleted." });
    } catch (e) {
      setNotice({ type: "error", text: (e as Error).message });
    } finally {
      setBusyId(null);
    }
  }

  const sorted = [...items].sort(
    (a, b) => ORDER[a.approvalStatus] - ORDER[b.approvalStatus],
  );

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Manage menu items</h2>

      <div className="flex flex-wrap gap-3">
        <input
          type="search"
          aria-label="Search menu items"
          placeholder="Search item or vendor"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${input} w-full sm:w-72`}
        />
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className={`${input} capitalize`}
        >
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={input}
        >
          <option value="all">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {notice && (
        <p
          role={notice.type === "error" ? "alert" : "status"}
          className={`rounded-md p-3 text-sm ${notice.type === "ok" ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-800"}`}
        >
          {notice.text}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-md bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-neutral-600">Loading menu items…</p>
      ) : sorted.length === 0 ? (
        <p className="rounded-lg border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-600">
          No menu items match your filters.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
          <table className="w-full min-w-225 text-left text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50 text-neutral-600">
              <tr>
                <th className="px-4 py-3 font-medium">Item</th>
                <th className="px-4 py-3 font-medium">Vendor</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {sorted.map((i) => (
                <tr key={i._id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={i.image}
                        alt=""
                        className="h-10 w-10 rounded-md object-cover"
                      />
                      <div>
                        <p className="font-medium">{i.name}</p>
                        <p className="text-xs text-neutral-500">
                          {i.category} · {i.location}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p>{i.vendorName}</p>
                    <p className="text-xs text-neutral-500">{i.vendorEmail}</p>
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    {fmtPrice(i.price)}
                  </td>
                  <td className="px-4 py-3">
                    <ApprovalBadge status={i.approvalStatus} />
                    <p className="mt-1 text-xs text-neutral-500">
                      {isPublic(i)
                        ? "Live on Browse Menu"
                        : "Not shown to customers"}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap justify-end gap-2">
                      <button
                        onClick={() => setViewing(i)}
                        className="rounded-md border border-neutral-300 px-3 py-1.5 hover:bg-neutral-50"
                      >
                        View
                      </button>
                      {i.approvalStatus !== "approved" && (
                        <button
                          onClick={() => review(i, "approved")}
                          disabled={busyId === i._id}
                          className="rounded-md bg-[#1E3A2B] px-3 py-1.5 text-white hover:bg-[#16301F] disabled:opacity-60"
                        >
                          Approve
                        </button>
                      )}
                      {i.approvalStatus !== "rejected" && (
                        <button
                          onClick={() => review(i, "rejected")}
                          disabled={busyId === i._id}
                          className="rounded-md bg-amber-600 px-3 py-1.5 text-white hover:bg-amber-700 disabled:opacity-60"
                        >
                          Reject
                        </button>
                      )}
                      <button
                        onClick={() => remove(i)}
                        disabled={busyId === i._id}
                        className="rounded-md bg-red-600 px-3 py-1.5 text-white hover:bg-red-700 disabled:opacity-60"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {viewing && (
        <Modal title="Item details" onClose={() => setViewing(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={viewing.image}
            alt={viewing.name}
            className="h-44 w-full rounded-md object-cover"
          />
          <div className="mt-3 flex items-start justify-between gap-3">
            <h4 className="text-base font-semibold">{viewing.name}</h4>
            <ApprovalBadge status={viewing.approvalStatus} />
          </div>
          <dl className="mt-3 grid grid-cols-[110px_1fr] gap-y-2 text-sm">
            <dt className="text-neutral-600">Vendor</dt>
            <dd>
              {viewing.vendorName} ({viewing.vendorEmail})
            </dd>
            <dt className="text-neutral-600">Category</dt>
            <dd>{viewing.category}</dd>
            <dt className="text-neutral-600">Price</dt>
            <dd>{fmtPrice(viewing.price)}</dd>
            <dt className="text-neutral-600">Location</dt>
            <dd>{viewing.location}</dd>
            <dt className="text-neutral-600">Description</dt>
            <dd>{viewing.description}</dd>
            <dt className="text-neutral-600">Availability</dt>
            <dd>{viewing.available ? "Available" : "Unavailable"}</dd>
            <dt className="text-neutral-600">Submitted</dt>
            <dd>{fmtDate(viewing.createdAt)}</dd>
          </dl>
        </Modal>
      )}
    </div>
  );
}
