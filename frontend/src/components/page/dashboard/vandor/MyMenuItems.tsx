"use client";

import { useEffect, useState } from "react";
import {
  deleteMenuItem,
  getMyItems,
  setItemAvailability,
  updateMenuItem,
} from "@/services/vendor";
import { fmtDate, fmtPrice } from "@/lib/format";
import { isActive, isPublic, type MenuItem } from "@/types/vendor";
import Modal from "../shared/Modal";
import ApprovalBadge from "./ApprovalBadge";
import MenuItemForm from "./MenuItemForm";

const visibility = (i: MenuItem) =>
  i.approvalStatus === "rejected"
    ? "Hidden — rejected"
    : i.approvalStatus === "pending"
      ? "Hidden until approved"
      : i.available
        ? "Visible to customers"
        : "Hidden — unavailable";

export default function MyMenuItems() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [viewing, setViewing] = useState<MenuItem | null>(null);
  const [editing, setEditing] = useState<MenuItem | null>(null);

  useEffect(() => {
    let active = true;
    getMyItems()
      .then((l) => active && setItems(l))
      .catch((e: Error) => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  async function toggle(item: MenuItem) {
    setBusyId(item._id);
    setNotice(null);
    try {
      await setItemAvailability(item._id, !item.available);
      setItems((prev) =>
        prev.map((i) =>
          i._id === item._id ? { ...i, available: !i.available } : i,
        ),
      );
    } catch (e) {
      setNotice({ type: "error", text: (e as Error).message });
    } finally {
      setBusyId(null);
    }
  }

  async function remove(item: MenuItem) {
    if (!window.confirm(`Delete "${item.name}"? This can't be undone.`)) return;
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

  if (loading)
    return <p className="text-sm text-neutral-600">Loading your menu items…</p>;
  if (error)
    return (
      <p role="alert" className="rounded-md bg-red-50 p-4 text-sm text-red-800">
        {error}
      </p>
    );

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">My menu items</h2>

      {notice && (
        <p
          role={notice.type === "error" ? "alert" : "status"}
          className={`rounded-md p-3 text-sm ${notice.type === "ok" ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-800"}`}
        >
          {notice.text}
        </p>
      )}

      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-600">
          You have not added any menu items yet.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
          <table className="w-full min-w-205 text-left text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50 text-neutral-600">
              <tr>
                <th className="px-4 py-3 font-medium">Item</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Location</th>
                <th className="px-4 py-3 font-medium">Approval</th>
                <th className="px-4 py-3 font-medium">Available</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {items.map((i) => (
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
                        <p className="text-xs text-neutral-500">{i.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    {fmtPrice(i.price)}
                  </td>
                  <td className="px-4 py-3">{i.location}</td>
                  <td className="px-4 py-3">
                    <ApprovalBadge status={i.approvalStatus} />
                    <p className="mt-1 text-xs text-neutral-500">
                      {visibility(i)}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      role="switch"
                      aria-checked={i.available}
                      aria-label={`Availability for ${i.name}`}
                      disabled={
                        busyId === i._id || i.approvalStatus === "rejected"
                      }
                      onClick={() => toggle(i)}
                      className={`relative h-6 w-11 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A2B] ${i.available ? "bg-[#1E3A2B]" : "bg-neutral-300"}`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${i.available ? "translate-x-5" : ""}`}
                      />
                    </button>
                    <p className="mt-1 text-xs text-neutral-500">
                      {isActive(i) ? "Active" : "Inactive"}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setViewing(i)}
                        className="rounded-md border border-neutral-300 px-3 py-1.5 hover:bg-neutral-50"
                      >
                        View
                      </button>
                      <button
                        onClick={() => setEditing(i)}
                        className="rounded-md border border-neutral-300 px-3 py-1.5 hover:bg-neutral-50"
                      >
                        Edit
                      </button>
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
            <dt className="text-neutral-600">Customers see it</dt>
            <dd>
              {isPublic(viewing) ? "Yes" : "No"} — {visibility(viewing)}
            </dd>
            <dt className="text-neutral-600">Added on</dt>
            <dd>{fmtDate(viewing.createdAt)}</dd>
          </dl>
        </Modal>
      )}

      {editing && (
        <Modal title="Edit menu item" onClose={() => setEditing(null)}>
          <MenuItemForm
            initial={editing}
            submitLabel="Save changes"
            successMessage="Menu item updated."
            onCancel={() => setEditing(null)}
            onSubmit={async (values) => {
              const updated = await updateMenuItem(editing._id, values);
              setItems((prev) =>
                prev.map((i) => (i._id === updated._id ? updated : i)),
              );
            }}
          />
        </Modal>
      )}
    </div>
  );
}
