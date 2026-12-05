"use client";

import { useEffect, useState } from "react";
import type { Order } from "@/types/order";
import { useCustomerOrders } from "@/hooks/useCustomerOrders";
import StatusBadge from "../shared/StatusBadge";

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export default function MyOrders() {
  const { orders, loading, error, cancelOrder } = useCustomerOrders();
  const [selected, setSelected] = useState<Order | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  // Close details with Escape
  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  async function handleCancel(order: Order) {
    if (!window.confirm(`Cancel your order for ${order.itemName}?`)) return;
    setBusyId(order._id);
    setNotice(null);
    try {
      await cancelOrder(order._id);
      setNotice({ type: "ok", text: "Order cancelled." });
      setSelected((s) =>
        s && s._id === order._id ? { ...s, status: "cancelled" } : s,
      );
    } catch (e) {
      setNotice({ type: "error", text: (e as Error).message });
    } finally {
      setBusyId(null);
    }
  }

  if (loading)
    return <p className="text-sm text-neutral-600">Loading your orders…</p>;
  if (error)
    return (
      <p role="alert" className="rounded-md bg-red-50 p-4 text-sm text-red-800">
        {error}
      </p>
    );

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">My orders</h2>

      {notice && (
        <p
          role={notice.type === "error" ? "alert" : "status"}
          className={`rounded-md p-3 text-sm ${notice.type === "ok" ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-800"}`}
        >
          {notice.text}
        </p>
      )}

      {orders.length === 0 ? (
        <p className="rounded-lg border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-600">
          You have not ordered anything yet.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
          <table className="w-full min-w-190 text-left text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50 text-neutral-600">
              <tr>
                <th className="px-4 py-3 font-medium">Item</th>
                <th className="px-4 py-3 font-medium">Vendor</th>
                <th className="px-4 py-3 font-medium">Delivery date</th>
                <th className="px-4 py-3 font-medium">Requested</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {orders.map((o) => (
                <tr key={o._id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={o.itemImage}
                        alt=""
                        className="h-10 w-10 rounded-md object-cover"
                      />
                      <span className="font-medium">{o.itemName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">{o.vendorName}</td>
                  <td className="px-4 py-3">{fmt(o.deliveryDate)}</td>
                  <td className="px-4 py-3">{fmt(o.createdAt)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setSelected(o)}
                        className="rounded-md border border-neutral-300 px-3 py-1.5 hover:bg-neutral-50  focus-visible:outline-2 focus-visible:outline-[#1E3A2B]"
                      >
                        Details
                      </button>
                      {o.status === "pending" && (
                        <button
                          onClick={() => handleCancel(o)}
                          disabled={busyId === o._id}
                          className="rounded-md bg-red-600 px-3 py-1.5 text-white hover:bg-red-700 disabled:opacity-60  focus-visible:outline-2 focus-visible:outline-red-600"
                        >
                          {busyId === o._id ? "Cancelling…" : "Cancel"}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 grid place-items-center p-4">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setSelected(null)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Order details"
            className="relative w-full max-w-md overflow-hidden rounded-lg bg-white shadow-xl"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={selected.itemImage}
              alt={selected.itemName}
              className="h-44 w-full object-cover"
            />
            <div className="space-y-3 p-5 text-sm">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-semibold">{selected.itemName}</h3>
                <StatusBadge status={selected.status} />
              </div>
              <dl className="grid grid-cols-[110px_1fr] gap-y-2">
                <dt className="text-neutral-600">Vendor</dt>
                <dd>
                  {selected.vendorName}
                  {selected.vendorEmail ? ` (${selected.vendorEmail})` : ""}
                </dd>
                <dt className="text-neutral-600">Delivery date</dt>
                <dd>{fmt(selected.deliveryDate)}</dd>
                <dt className="text-neutral-600">Address</dt>
                <dd>{selected.deliveryAddress}</dd>
                <dt className="text-neutral-600">Your message</dt>
                <dd>{selected.message || "—"}</dd>
                <dt className="text-neutral-600">Requested on</dt>
                <dd>{fmt(selected.createdAt)}</dd>
              </dl>
              <div className="flex justify-end gap-2 pt-2">
                {selected.status === "pending" && (
                  <button
                    onClick={() => handleCancel(selected)}
                    disabled={busyId === selected._id}
                    className="rounded-md bg-red-600 px-4 py-2 text-white hover:bg-red-700 disabled:opacity-60"
                  >
                    Cancel order
                  </button>
                )}
                <button
                  onClick={() => setSelected(null)}
                  className="rounded-md border border-neutral-300 px-4 py-2 hover:bg-neutral-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
