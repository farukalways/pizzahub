"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { createOrder } from "@/services/customer";
import { authClient } from "@/lib/authClient";

type Props = {
  menuItemId: string;
  itemName: string;
  vendorId: string; // used only to hide/disable the button for the owner; the API must enforce it too
};

const today = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

const field =
  "mt-1 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1E3A2B]";

/** "Order" button + order form modal. Put it on the menu item details page. */
export default function OrderForm({ menuItemId, itemName, vendorId }: Props) {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isOwner = session?.user?.id === vendorId;

  function openForm() {
    if (!session) return router.push("/login");
    setNotice(null);
    setOpen(true);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setNotice(null);

    if (!deliveryDate || deliveryDate < today())
      return setNotice({
        type: "error",
        text: "Please choose a delivery date that is today or later.",
      });
    if (deliveryAddress.trim().length < 5)
      return setNotice({
        type: "error",
        text: "Please enter a complete delivery address.",
      });

    setSubmitting(true);
    try {
      // Customer, vendor and item are detected by the server from the login session + menuItemId
      await createOrder({
        menuItemId,
        deliveryDate,
        deliveryAddress: deliveryAddress.trim(),
        message: message.trim(),
      });
      setNotice({
        type: "ok",
        text: "Order placed! The vendor will review it soon.",
      });
      setDeliveryDate("");
      setDeliveryAddress("");
      setMessage("");
    } catch (err) {
      setNotice({ type: "error", text: (err as Error).message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <button
        onClick={openForm}
        disabled={isOwner}
        className="rounded-md bg-[#1E3A2B] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#16301F] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A2B]"
      >
        Order
      </button>
      {isOwner && (
        <p className="mt-2 text-sm text-neutral-600">
          You can not order your own item.
        </p>
      )}

      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center p-4">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setOpen(false)}
          />
          <form
            onSubmit={onSubmit}
            role="dialog"
            aria-modal="true"
            aria-label={`Order ${itemName}`}
            className="relative w-full max-w-md space-y-4 rounded-lg bg-white p-5 shadow-xl"
          >
            <h3 className="text-lg font-semibold">Order: {itemName}</h3>

            {notice && (
              <p
                role={notice.type === "error" ? "alert" : "status"}
                className={`rounded-md p-3 text-sm ${notice.type === "ok" ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-800"}`}
              >
                {notice.text}{" "}
                {notice.type === "ok" && (
                  <Link
                    href="/dashboard/customer/orders"
                    className="font-medium underline"
                  >
                    View my orders
                  </Link>
                )}
              </p>
            )}

            <label className="block text-sm">
              <span className="font-medium">Delivery date</span>
              <input
                type="date"
                required
                min={today()}
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                className={field}
              />
            </label>

            <label className="block text-sm">
              <span className="font-medium">Delivery address</span>
              <textarea
                required
                rows={2}
                maxLength={200}
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                className={field}
              />
            </label>

            <label className="block text-sm">
              <span className="font-medium">
                Additional message / special instructions (optional)
              </span>
              <textarea
                rows={3}
                maxLength={300}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className={field}
              />
            </label>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md border border-neutral-300 px-4 py-2 text-sm hover:bg-neutral-50"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-md bg-[#1E3A2B] px-4 py-2 text-sm font-medium text-white hover:bg-[#16301F] disabled:opacity-60"
              >
                {submitting ? "Placing order…" : "Place order"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
