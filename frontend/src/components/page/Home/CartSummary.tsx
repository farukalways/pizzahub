"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import type { CartState } from "@/hooks/useCart";
import { FREE_DELIVERY_THRESHOLD } from "@/data/home-mock";
import { formatBDT } from "@/lib/format";

/** Floating cart button + summary panel. No login required. */
export function CartSummary({ cart }: { cart: CartState }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (cart.itemCount === 0) return null;

  const progress = Math.min(
    100,
    (cart.subtotal / FREE_DELIVERY_THRESHOLD) * 100,
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-40 flex items-center gap-3 rounded-full bg-red-600 py-3 pl-4 pr-5 text-white shadow-xl transition-colors hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
        aria-label={`Open cart, ${cart.itemCount} items, total ${formatBDT(cart.total)}`}
      >
        <span className="relative">
          <ShoppingBag className="h-5 w-5" aria-hidden />
          <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-red-700">
            {cart.itemCount}
          </span>
        </span>
        <span className="font-semibold">{formatBDT(cart.total)}</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-gray-900/50"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Your cart"
            className="absolute inset-x-0 bottom-0 flex max-h-[85vh] flex-col rounded-t-2xl bg-white shadow-2xl sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-96 sm:rounded-2xl"
          >
            <header className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h2 className="text-lg font-bold text-gray-800">
                Your cart ({cart.itemCount})
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close cart"
                className="rounded-lg p-1 text-gray-500 hover:bg-gray-50 hover:text-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </header>

            <div className="border-b border-gray-100 bg-red-50 px-5 py-3 text-sm">
              {cart.freeDelivery ? (
                <p className="font-medium text-green-700">
                  You&apos;ve unlocked free delivery.
                </p>
              ) : (
                <p className="text-gray-700">
                  Add{" "}
                  <span className="font-semibold text-red-700">
                    {formatBDT(cart.amountToFreeDelivery)}
                  </span>{" "}
                  more for free delivery.
                </p>
              )}
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-red-200">
                <div
                  className="h-full rounded-full bg-red-600 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <ul className="flex-1 divide-y divide-gray-100 overflow-y-auto px-5">
              {cart.lines.map(({ item, quantity }) => (
                <li key={item.id} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-gray-800">
                      {item.name}
                    </p>
                    <p className="text-xs text-gray-500">{item.vendorName}</p>
                    <p className="mt-0.5 text-sm text-gray-700">
                      {formatBDT(item.price * quantity)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 rounded-lg border border-gray-200">
                    <button
                      type="button"
                      onClick={() => cart.setQuantity(item.id, quantity - 1)}
                      aria-label={
                        quantity === 1
                          ? `Remove ${item.name}`
                          : `Decrease ${item.name}`
                      }
                      className="p-1.5 text-gray-600 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                    >
                      {quantity === 1 ? (
                        <Trash2 className="h-4 w-4" aria-hidden />
                      ) : (
                        <Minus className="h-4 w-4" aria-hidden />
                      )}
                    </button>
                    <span className="w-5 text-center text-sm font-semibold text-gray-800">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => cart.setQuantity(item.id, quantity + 1)}
                      aria-label={`Increase ${item.name}`}
                      className="p-1.5 text-gray-600 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                    >
                      <Plus className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <footer className="space-y-2 border-t border-gray-100 px-5 py-4 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>{formatBDT(cart.subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Delivery</span>
                <span
                  className={
                    cart.freeDelivery ? "font-medium text-green-700" : ""
                  }
                >
                  {cart.freeDelivery ? "Free" : formatBDT(cart.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-gray-800">
                <span>Total</span>
                <span>{formatBDT(cart.total)}</span>
              </div>
              <Link
                href="/checkout"
                className="mt-2 block rounded-xl bg-red-600 py-3 text-center font-semibold text-white transition-colors hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
              >
                Continue to checkout
              </Link>
              <p className="text-center text-xs text-gray-500">
                You can sign in or continue as a guest at checkout.
              </p>
            </footer>
          </aside>
        </div>
      )}
    </>
  );
}
