"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import {
  cancelCustomerOrder,
  fetchMyOrders,
  formatDateOnly,
  formatDateTime,
  type CustomerOrder,
  type OrderStatus,
} from "@/lib/customer-order-api";

const STATUS_BADGE: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  accepted: "bg-emerald-100 text-emerald-800 border-emerald-200",
  rejected: "bg-rose-100 text-rose-800 border-rose-200",
  cancelled: "bg-slate-200 text-slate-700 border-slate-300",
};

export default function CustomerMyOrdersPage() {
  const { data: session, isPending } = useSession();
  const userId = session?.user?.id ? String(session.user.id) : "";

  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<CustomerOrder | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionNotice, setActionNotice] = useState("");
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    if (isPending) {
      return;
    }
    if (!userId) {
      return;
    }
    let active = true;

    async function loadOrders() {
      setLoading(true);
      setError("");
      try {
        const data = await fetchMyOrders(userId);
        if (active) setOrders(data);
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
  }, [userId, isPending]);

  const isOwnOrder = (order: CustomerOrder) => {
    if (!userId) return false;
    const ownerId = order.userId || order.customerId;
    return !ownerId || String(ownerId) === userId;
  };

  const canCancelOrder = (order: CustomerOrder) =>
    order.status === "pending" && isOwnOrder(order);

  const handleCancelOrder = async (order: CustomerOrder) => {
    setActionNotice("");

    if (!isOwnOrder(order)) {
      setActionNotice("You cannot cancel another customer's order.");
      return;
    }

    if (order.status !== "pending") {
      setActionNotice(
        `Cannot cancel an order that is already ${order.status}.`,
      );
      return;
    }

    setCancellingId(order._id);
    try {
      const updated = await cancelCustomerOrder(order._id);
      setOrders((prev) =>
        prev.map((item) =>
          item._id === order._id
            ? { ...item, ...(updated || {}), status: "cancelled" }
            : item,
        ),
      );
      if (selectedOrder?._id === order._id) {
        setSelectedOrder((prev) =>
          prev ? { ...prev, status: "cancelled" } : null,
        );
      }
      setActionNotice(`Order for "${order.itemName}" has been cancelled.`);
    } catch (err) {
      setActionNotice(
        err instanceof Error ? err.message : "Failed to cancel order",
      );
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return (
      <div className="h-72 animate-pulse rounded-xl border border-slate-200 bg-white" />
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {actionNotice && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-medium text-slate-800">
          {actionNotice}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">My Orders</h2>
          <p className="text-xs text-slate-500">
            View item details, delivery schedule, status, or cancel pending
            orders.
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-base font-semibold text-slate-800">
              You have no orders yet.
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Browse the menu to place your first pizza order.
            </p>
            <Link
              href="/browse-menu"
              className="mt-4 inline-block rounded-lg bg-[#E63946] px-4 py-2 text-sm font-semibold text-white"
            >
              Explore Menu
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-4 py-3.5">Item</th>
                  <th className="px-4 py-3.5">Vendor Info</th>
                  <th className="px-4 py-3.5">Delivery Date</th>
                  <th className="px-4 py-3.5">Delivery Address</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Request Date</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 align-top text-slate-700">
                {orders.map((order) => {
                  const cancellable = canCancelOrder(order);
                  const isCancelling = cancellingId === order._id;

                  return (
                    <tr key={order._id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <Image
                            src={order.itemImage || "/placeholder-food.jpg"}
                            alt={order.itemName}
                            width={48}
                            height={48}
                            className="h-12 w-12 shrink-0 rounded-lg border border-slate-200 object-cover"
                          />
                          <div>
                            <p className="font-semibold text-slate-900">
                              {order.itemName}
                            </p>
                            <p className="text-xs text-slate-500">
                              Qty: {order.quantity} • ৳
                              {Number(order.totalPrice || 0).toFixed(0)}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-900">
                          {order.vendorName ||
                            `Kitchen #${String(order.vendorId || "").slice(-4)}`}
                        </p>
                        {order.vendorAddress && (
                          <p className="text-xs text-slate-500">
                            {order.vendorAddress}
                          </p>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 text-xs font-medium text-slate-800">
                        {formatDateOnly(order.deliveryDate)}
                      </td>

                      <td className="max-w-52 px-4 py-3.5 text-xs text-slate-600">
                        {order.deliveryAddress}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
                            STATUS_BADGE[order.status] ||
                            "bg-slate-100 text-slate-700 border-slate-200"
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600">
                        {formatDateTime(order.createdAt)}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(order)}
                            className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            Details
                          </button>

                          <button
                            type="button"
                            disabled={!cancellable || isCancelling}
                            onClick={() => handleCancelOrder(order)}
                            className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            {isCancelling ? "Cancelling..." : "Cancel"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Order Details"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <Image
                  src={selectedOrder.itemImage || "/placeholder-food.jpg"}
                  alt={selectedOrder.itemName}
                  width={56}
                  height={56}
                  className="h-14 w-14 rounded-lg border border-slate-200 object-cover"
                />
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {selectedOrder.itemName}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Order ID: {selectedOrder._id}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg px-2 py-1 text-sm font-bold text-slate-500 hover:bg-slate-100"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Status</dt>
                <dd className="font-semibold capitalize text-slate-900">
                  {selectedOrder.status}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Vendor</dt>
                <dd className="font-medium text-slate-900">
                  {selectedOrder.vendorName ||
                    `Kitchen #${String(selectedOrder.vendorId || "").slice(-4)}`}
                </dd>
              </div>
              {selectedOrder.sizeLabel && (
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Size</dt>
                  <dd className="font-medium text-slate-900">
                    {selectedOrder.sizeLabel}
                  </dd>
                </div>
              )}
              {selectedOrder.addons && selectedOrder.addons.length > 0 && (
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Add-ons</dt>
                  <dd className="text-right font-medium text-slate-900">
                    {selectedOrder.addons.map((a) => a.name).join(", ")}
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Quantity & Total</dt>
                <dd className="font-bold text-[#E63946]">
                  {selectedOrder.quantity} × • ৳
                  {Number(selectedOrder.totalPrice || 0).toFixed(0)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Delivery Date</dt>
                <dd className="font-medium text-slate-900">
                  {formatDateOnly(selectedOrder.deliveryDate)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Delivery Address</dt>
                <dd className="max-w-xs text-right font-medium text-slate-900">
                  {selectedOrder.deliveryAddress}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Request Date</dt>
                <dd className="font-medium text-slate-900">
                  {formatDateTime(selectedOrder.createdAt)}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4">
              {canCancelOrder(selectedOrder) && (
                <button
                  type="button"
                  disabled={cancellingId === selectedOrder._id}
                  onClick={() => handleCancelOrder(selectedOrder)}
                  className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                >
                  {cancellingId === selectedOrder._id
                    ? "Cancelling..."
                    : "Cancel Order"}
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
