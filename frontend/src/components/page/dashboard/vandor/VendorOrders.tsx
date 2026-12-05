"use client";

import { useEffect, useState } from "react";
import { getVendorOrders, updateOrderStatus } from "@/services/vendor";
import { fmtDate } from "@/lib/format";
import type { OrderStatus } from "@/types/order";
import type { VendorOrder } from "@/types/vendor";
import StatusBadge from "../shared/StatusBadge";

const FILTERS: ("all" | OrderStatus)[] = [
  "all",
  "pending",
  "accepted",
  "rejected",
  "cancelled",
];

export default function VendorOrders() {
  const [orders, setOrders] = useState<VendorOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    getVendorOrders()
      .then((l) => active && setOrders(l))
      .catch((e: Error) => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  async function decide(order: VendorOrder, status: "accepted" | "rejected") {
    if (
      !window.confirm(
        `${status === "accepted" ? "Accept" : "Reject"} the order for ${order.itemName}? This can't be changed later.`,
      )
    )
      return;
    setBusyId(order._id);
    setNotice(null);
    try {
      await updateOrderStatus(order._id, status);
      setOrders((prev) =>
        prev.map((o) => (o._id === order._id ? { ...o, status } : o)),
      );
      setNotice({ type: "ok", text: `Order ${status}.` });
    } catch (e) {
      setNotice({ type: "error", text: (e as Error).message });
    } finally {
      setBusyId(null);
    }
  }

  if (loading)
    return <p className="text-sm text-neutral-600">Loading orders…</p>;
  if (error)
    return (
      <p role="alert" className="rounded-md bg-red-50 p-4 text-sm text-red-800">
        {error}
      </p>
    );

  const shown =
    filter === "all" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Customer orders</h2>
        <label className="text-sm">
          <span className="mr-2 text-neutral-600">Show</span>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as typeof filter)}
            className="rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm capitalize focus-visible:outline-2 focus-visible:outline-[#1E3A2B]"
          >
            {FILTERS.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </label>
      </div>

      {notice && (
        <p
          role={notice.type === "error" ? "alert" : "status"}
          className={`rounded-md p-3 text-sm ${notice.type === "ok" ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-800"}`}
        >
          {notice.text}
        </p>
      )}

      {shown.length === 0 ? (
        <p className="rounded-lg border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-600">
          No orders to show.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
          <table className="w-full min-w-245 text-left text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50 text-neutral-600">
              <tr>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Item</th>
                <th className="px-4 py-3 font-medium">Delivery</th>
                <th className="px-4 py-3 font-medium">Message</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 align-top">
              {shown.map((o) => (
                <tr key={o._id}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{o.customerName}</p>
                    <p className="text-xs text-neutral-500">
                      {o.customerEmail}
                    </p>
                    {o.customerPhone && (
                      <p className="text-xs text-neutral-500">
                        {o.customerPhone}
                      </p>
                    )}
                  </td>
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
                  <td className="px-4 py-3">
                    <p>{fmtDate(o.deliveryDate)}</p>
                    <p className="max-w-55 text-xs text-neutral-500">
                      {o.deliveryAddress}
                    </p>
                  </td>
                  <td className="max-w-50 px-4 py-3 text-neutral-700">
                    {o.message || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="px-4 py-3">
                    {o.status === "pending" ? (
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => decide(o, "accepted")}
                          disabled={busyId === o._id}
                          className="rounded-md bg-[#1E3A2B] px-3 py-1.5 text-white hover:bg-[#16301F] disabled:opacity-60"
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => decide(o, "rejected")}
                          disabled={busyId === o._id}
                          className="rounded-md bg-red-600 px-3 py-1.5 text-white hover:bg-red-700 disabled:opacity-60"
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <p className="text-right text-xs text-neutral-500">
                        No actions
                      </p>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
