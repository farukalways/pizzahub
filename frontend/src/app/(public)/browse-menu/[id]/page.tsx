"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  fetchCurrentSessionUser,
  fetchPublicMenuItemById,
  formatLocationLabel,
  isItemOrderable,
  type ActiveSessionUser,
  type PublicMenuItem,
} from "@/lib/menu-api";
import Image from "next/image";

export default function MenuItemDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const itemId = params?.id ?? "";

  const [item, setItem] = useState<PublicMenuItem | null>(null);
  const [user, setUser] = useState<ActiveSessionUser | null>(null);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedSizeIdx, setSelectedSizeIdx] = useState(0);
  const [selectedAddonNames, setSelectedAddonNames] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [orderMessage, setOrderMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDetails() {
      if (!itemId) {
        setError("Invalid menu item ID.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");
      try {
        const [menuItem, sessionUser] = await Promise.all([
          fetchPublicMenuItemById(itemId),
          fetchCurrentSessionUser(),
        ]);

        if (!active) return;
        setItem(menuItem);
        setUser(sessionUser);
        setSelectedImageIdx(0);
        setSelectedSizeIdx(0);
        setSelectedAddonNames([]);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load item details",
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDetails();
    return () => {
      active = false;
    };
  }, [itemId]);

  const galleryImages = useMemo(() => {
    if (!item) return [];
    const list = [
      ...(Array.isArray(item.images) ? item.images : []),
      item.imageUrl,
    ]
      .map((u) => u?.trim())
      .filter((u): u is string => Boolean(u));
    return Array.from(new Set(list));
  }, [item]);

  const unitPrice = useMemo(() => {
    if (!item) return 0;
    const base =
      Array.isArray(item.sizes) && item.sizes[selectedSizeIdx]
        ? Number(item.sizes[selectedSizeIdx].price)
        : Number(item.price ?? item.basePrice ?? 0);

    const addonsTotal = (item.addons ?? [])
      .filter((a) => selectedAddonNames.includes(a.name))
      .reduce((sum, a) => sum + Number(a.price || 0), 0);

    return base + addonsTotal;
  }, [item, selectedSizeIdx, selectedAddonNames]);

  const toggleAddon = (addonName: string) => {
    setSelectedAddonNames((prev) =>
      prev.includes(addonName)
        ? prev.filter((name) => name !== addonName)
        : [...prev, addonName],
    );
  };

  const handleOrderClick = () => {
    setOrderMessage("");
    const currentPath = `/browse-menu/${itemId}`;

    if (!user) {
      router.push(`/sign-in?callbackUrl=${encodeURIComponent(currentPath)}`);
      return;
    }

    if (user.role === "admin") {
      setOrderMessage("Admins cannot place customer orders.");
      return;
    }

    if (user.role === "vendor" || (item && user.id === item.vendorId)) {
      setOrderMessage("Vendors cannot order their own items.");
      return;
    }

    if (!item || !isItemOrderable(item)) {
      setOrderMessage("Only approved and active items can be ordered.");
      return;
    }

    // Replace this block with your order creation API call or cart drawer state
    setOrderMessage(
      `Order ready for ${quantity} × ${item.name} (Total: ৳${(unitPrice * quantity).toFixed(0)}).`,
    );
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="h-80 animate-pulse rounded-xl bg-slate-200" />
          <div className="space-y-4">
            <div className="h-6 w-1/3 animate-pulse rounded bg-slate-200" />
            <div className="h-9 w-3/4 animate-pulse rounded bg-slate-200" />
            <div className="h-24 w-full animate-pulse rounded bg-slate-200" />
            <div className="h-12 w-full animate-pulse rounded bg-slate-200" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !item) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <h1 className="text-xl font-bold text-red-800">Item Unavailable</h1>
          <p className="mt-2 text-sm text-red-700">
            {error || "This menu item does not exist or has an invalid ID."}
          </p>
          <Link
            href="/browse-menu"
            className="mt-5 inline-block rounded-lg bg-[#E63946] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Back to Menu
          </Link>
        </div>
      </main>
    );
  }

  const orderable = isItemOrderable(item);
  const isOwnVendorItem =
    Boolean(user) && (user?.role === "vendor" || user?.id === item.vendorId);
  const isAdminUser = user?.role === "admin";
  const canPlaceOrder = orderable && !isOwnVendorItem && !isAdminUser;

  let restrictionNotice = "";
  if (!orderable) {
    restrictionNotice =
      "This item is currently not approved or inactive for ordering.";
  } else if (isAdminUser) {
    restrictionNotice = "Admins cannot place customer orders.";
  } else if (isOwnVendorItem) {
    restrictionNotice = "Vendors cannot order their own items.";
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          href="/browse-menu"
          className="text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          ← Back to Browse Menu
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Multiple Images Gallery */}
        <div className="space-y-3">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            <Image
              width={80}
              height={80}
              src={galleryImages[selectedImageIdx] || "/placeholder-food.jpg"}
              alt={`${item.name} view ${selectedImageIdx + 1}`}
              className="h-80 w-full object-cover sm:h-96"
            />
          </div>

          {galleryImages.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`h-20 w-24 shrink-0 overflow-hidden rounded-lg border-2 ${
                    selectedImageIdx === idx
                      ? "border-[#E63946]"
                      : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                >
                  <Image
                    width={80}
                    height={80}
                    src={imgUrl}
                    alt={`${item.name} thumbnail ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Item Info & Order Box */}
        <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-[#E63946]">
                {item.categoryName}
              </span>
              {!orderable && (
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                  Unavailable for Order
                </span>
              )}
            </div>

            <div className="mt-3 flex items-baseline justify-between gap-4">
              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                {item.name}
              </h1>
              <span className="text-2xl font-bold text-[#E63946]">
                ৳{unitPrice.toFixed(0)}
              </span>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {item.description}
            </p>
          </div>

          {/* Vendor & Location Metadata */}
          <div className="grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
            <div>
              <span className="block text-xs font-semibold uppercase text-slate-500">
                Vendor Info
              </span>
              <span className="mt-0.5 block font-medium text-slate-900">
                {item.vendorName || `Kitchen #${item.vendorId.slice(-4)}`}
              </span>
            </div>

            <div>
              <span className="block text-xs font-semibold uppercase text-slate-500">
                Location
              </span>
              <span className="mt-0.5 block font-medium text-slate-900">
                {formatLocationLabel(item)}
              </span>
            </div>
          </div>

          {/* Size Selector */}
          {Array.isArray(item.sizes) && item.sizes.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-semibold text-slate-800">
                Select Size
              </p>
              <div className="flex flex-wrap gap-2">
                {item.sizes.map((size, idx) => (
                  <button
                    key={`${size.label}-${idx}`}
                    type="button"
                    onClick={() => setSelectedSizeIdx(idx)}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                      selectedSizeIdx === idx
                        ? "border-[#E63946] bg-red-50 text-[#E63946]"
                        : "border-slate-300 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {size.label} (+৳{Number(size.price).toFixed(0)})
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Addons Selector */}
          {Array.isArray(item.addons) && item.addons.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-semibold text-slate-800">
                Add-ons
              </p>
              <div className="space-y-2">
                {item.addons.map((addon) => {
                  const checked = selectedAddonNames.includes(addon.name);
                  return (
                    <label
                      key={addon.name}
                      className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAddon(addon.name)}
                          className="accent-[#E63946]"
                        />
                        {addon.name}
                      </span>
                      <span className="font-medium text-slate-700">
                        +৳{Number(addon.price).toFixed(0)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity + Order Button */}
          <div className="space-y-3 border-t border-slate-100 pt-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center rounded-lg border border-slate-300">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 py-2 text-sm font-bold text-slate-700"
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span className="px-3 py-2 text-sm font-semibold">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="px-3 py-2 text-sm font-bold text-slate-700"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleOrderClick}
                disabled={Boolean(user) && !canPlaceOrder}
                className="flex-1 rounded-lg bg-[#E63946] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {!user
                  ? "Sign In to Order"
                  : `Order • ৳${(unitPrice * quantity).toFixed(0)}`}
              </button>
            </div>

            {restrictionNotice && (
              <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
                {restrictionNotice}
              </p>
            )}

            {orderMessage && (
              <p className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-800">
                {orderMessage}
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
