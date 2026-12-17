"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
// import { authClient } from "@/lib/auth-client";
import {
  fetchVendorCustomerOrders,
  formatOrderDate,
  updateVendorOrderStatus,
  type OrderStatus,
  type VendorCustomerOrder,
} from "@/lib/vendor-order-api";

const STATUS_STYLE: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  accepted: "bg-emerald-100 text-emerald-800 border-emerald-200",
  rejected: "bg-rose-100 text-rose-800 border-rose-200",
  cancelled: "bg-slate-200 text-slate-700 border-slate-300",
};

export default function VendorCustomerOrdersPage() {
  //   const { data: session } = authClient.useSession();
  //   const currentVendorId = (
  //     session?.user as { id?: string; vendorId?: string } | undefined
  //   )?.id;

  const [orders, setOrders] = useState<VendorCustomerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadOrders() {
      setLoading(true);
      setError("");
      try {
        const list = await fetchVendorCustomerOrders();
        if (active) setOrders(list);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load orders",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadOrders();
    return () => {
      active = false;
    };
  }, []);

  const canDecideOrder = (order: VendorCustomerOrder) =>
    order.status === "pending";

  const handleDecision = async (
    order: VendorCustomerOrder,
    nextStatus: "accepted" | "rejected",
  ) => {
    setNotice("");

    if (order.status !== "pending") {
      setNotice(
        `This order is already ${order.status}. Status cannot be changed again.`,
      );
      return;
    }

    setProcessingId(order._id);
    try {
      const updated = await updateVendorOrderStatus(order._id, nextStatus);
      setOrders((prev) =>
        prev.map((item) =>
          item._id === order._id
            ? { ...item, ...(updated || {}), status: nextStatus }
            : item,
        ),
      );
      setNotice(
        `Order for "${order.itemName}" has been ${nextStatus}. Customer dashboard will now reflect "${nextStatus}".`,
      );
    } catch (err) {
      setNotice(
        err instanceof Error ? err.message : "Failed to update order status",
      );
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-56 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-72 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Customer Orders
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Review incoming orders for your menu items. Pending orders can be
            accepted or rejected once.
          </p>
        </div>
        <span className="inline-flex w-fit items-center rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
          Total: {orders.length}
        </span>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {notice && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm font-medium text-slate-800 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
          {notice}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {orders.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-base font-semibold text-slate-800 dark:text-slate-200">
              No customer orders yet.
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Orders placed on your approved menu items will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3.5">Customer Info</th>
                  <th className="px-4 py-3.5">Item Info</th>
                  <th className="px-4 py-3.5">Delivery Date</th>
                  <th className="px-4 py-3.5">Delivery Address</th>
                  <th className="px-4 py-3.5">Customer Message</th>
                  <th className="px-4 py-3.5">Order Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 align-top text-slate-700 dark:divide-slate-800 dark:text-slate-300">
                {orders.map((order) => {
                  const isPending = canDecideOrder(order);
                  const isBusy = processingId === order._id;
                  const customerMessage =
                    order.specialInstructions || order.message || "—";

                  return (
                    <tr
                      key={order._id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                    >
                      {/* Customer Info */}
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {order.customerName || "Customer"}
                        </p>
                        {order.customerEmail && (
                          <p className="text-xs text-slate-500">
                            {order.customerEmail}
                          </p>
                        )}
                        {order.customerPhone && (
                          <p className="text-xs text-slate-500">
                            {order.customerPhone}
                          </p>
                        )}
                      </td>

                      {/* Item Info */}
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <Image
                            src={order.itemImage || "/placeholder-food.jpg"}
                            alt={order.itemName}
                            width={48}
                            height={48}
                            className="h-12 w-12 shrink-0 rounded-lg border border-slate-200 object-cover dark:border-slate-700"
                          />
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-white">
                              {order.itemName}
                            </p>
                            <p className="text-xs text-slate-500">
                              Qty: {order.quantity} • ৳
                              {Number(order.totalPrice || 0).toFixed(0)}
                              {order.sizeLabel ? ` • ${order.sizeLabel}` : ""}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Delivery Date */}
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs font-medium text-slate-800 dark:text-slate-200">
                        {formatOrderDate(order.deliveryDate)}
                      </td>

                      {/* Delivery Address */}
                      <td className="max-w-52 px-4 py-3.5 text-xs text-slate-600 dark:text-slate-400">
                        {order.deliveryAddress}
                      </td>

                      {/* Customer Message */}
                      <td className="max-w-52 px-4 py-3.5 text-xs text-slate-600 dark:text-slate-400">
                        {customerMessage}
                      </td>

                      {/* Order Status */}
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
                            STATUS_STYLE[order.status] ||
                            "border-slate-200 bg-slate-100 text-slate-700"
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>

                      {/* Actions: Accept or Reject (Only once when pending) */}
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        {isPending ? (
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDecision(order, "accepted")}
                              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {isBusy ? "Saving..." : "Accept"}
                            </button>

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDecision(order, "rejected")}
                              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {isBusy ? "Saving..." : "Reject"}
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs font-medium capitalize text-slate-400">
                            {order.status === "cancelled"
                              ? "Cancelled by customer"
                              : `Finalized (${order.status})`}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
