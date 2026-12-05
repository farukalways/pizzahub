"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronLeft, Clock, MapPin } from "lucide-react";
import OrderForm from "@/components/page/dashboard/Customer/OrderForm";
import { authClient } from "@/lib/authClient";
import { formatBDT, labelize } from "@/lib/format";
import { getMenuItem } from "@/services/menu";
import type { FoodItem } from "@/types/menu";
import { Badge, RatingPill, discountOf } from "./menuUi";

const redBtn =
  "inline-flex items-center rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2";

function OrderSection({ item }: { item: FoodItem }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as
    | (NonNullable<typeof session>["user"] & {
        role?: string;
        blocked?: boolean;
      })
    | undefined;

  const note = (text: string) => (
    <div>
      <button disabled className={`${redBtn} cursor-not-allowed opacity-50`}>
        Order
      </button>
      <p className="mt-2 text-sm text-gray-600">{text}</p>
    </div>
  );

  // Only approved AND active items can be ordered (the server enforces this too)
  if (item.available === false)
    return note("This item is currently unavailable.");
  if (isPending) return note("Checking your account…");

  if (!user) {
    return (
      <button
        onClick={() =>
          router.push(
            `/login?redirect=${encodeURIComponent(`/menu/${item.id}`)}`,
          )
        }
        className={redBtn}
      >
        Sign in to order
      </button>
    );
  }
  if (user.blocked)
    return note("Your account is blocked, so you can't place orders.");
  if (user.role === "admin")
    return note("Admin accounts can't place customer orders.");
  if (user.id === item.vendorId)
    return note("This is your own item — you can't order it.");

  return (
    <OrderForm
      menuItemId={item.id}
      itemName={item.name}
      vendorId={item.vendorId}
    />
  );
}

export default function ItemDetails({ id }: { id: string }) {
  const [item, setItem] = useState<FoodItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let live = true;
    getMenuItem(id)
      .then((i) => live && setItem(i))
      .catch((e: Error) => live && setError(e.message))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[70vh] bg-gray-50">
        <div
          className="mx-auto grid max-w-7xl animate-pulse gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:px-8"
          aria-busy="true"
          aria-label="Loading item"
        >
          <div className="aspect-4/3 rounded-2xl bg-gray-200" />
          <div className="space-y-4">
            <div className="h-7 w-2/3 rounded bg-gray-200" />
            <div className="h-4 w-1/3 rounded bg-gray-200" />
            <div className="h-28 rounded-2xl bg-gray-200" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="min-h-[70vh] bg-gray-50 px-4 py-16">
        <div className="mx-auto flex max-w-xl flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
          <h1 className="text-xl font-bold text-gray-800">Item not found</h1>
          <p role="alert" className="mt-2 text-sm text-gray-600">
            {error ?? "This menu item doesn't exist."}
          </p>
          <Link href="/browse-menu" className={`${redBtn} mt-5`}>
            Back to menu
          </Link>
        </div>
      </div>
    );
  }

  const images = item.images?.length ? item.images : [item.image];
  const v = item.vendorInfo;
  const discount = discountOf(item);

  return (
    <div className="min-h-[70vh] bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/browse-menu"
          className="inline-flex items-center gap-1 text-sm font-medium text-gray-600 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden /> Back to menu
        </Link>

        <div className="mt-5 grid gap-8 lg:grid-cols-2">
          <div>
            <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={images[active]}
                alt={`${item.name} — photo ${active + 1}`}
                className="aspect-4/3 w-full object-cover"
              />
              {discount > 0 && (
                <span className="absolute right-3 top-3 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-red-700 shadow-sm">
                  {discount}% off
                </span>
              )}
            </div>
            {images.length > 1 && (
              <div
                className="mt-3 flex gap-2 overflow-x-auto"
                role="group"
                aria-label="Item photos"
              >
                {images.map((src, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActive(i)}
                    aria-label={`Show photo ${i + 1}`}
                    aria-pressed={i === active}
                    className={`h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 ${i === active ? "border-red-600" : "border-transparent"}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
                  {labelize(item.categoryId)}
                </span>
                {item.badge && <Badge badge={item.badge} />}
                {v.plan === "premium" && (
                  <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
                    ★ Featured
                  </span>
                )}
              </div>
              <h1 className="mt-3 text-2xl font-bold text-gray-800 sm:text-3xl">
                {item.name}
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-600">
                <RatingPill
                  rating={item.rating}
                  reviewCount={item.reviewCount}
                />
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-4 w-4 text-gray-400" aria-hidden />{" "}
                  {item.location}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-4 w-4 text-gray-400" aria-hidden />{" "}
                  {item.deliveryTime}
                </span>
              </div>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-gray-800">
                {formatBDT(item.price)}
              </span>
              {item.originalPrice && (
                <span className="text-base text-gray-400 line-through">
                  {formatBDT(item.originalPrice)}
                </span>
              )}
            </div>

            <div>
              <h2 className="text-sm font-semibold text-gray-800">
                About this dish
              </h2>
              <p className="mt-1 leading-relaxed text-gray-600">
                {item.description || "No description provided."}
              </p>
            </div>

            <section
              className="rounded-2xl border border-gray-200 bg-white p-5"
              aria-label="Vendor info"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-semibold text-gray-800">{v.name}</h2>
                {v.plan === "premium" && (
                  <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
                    ★ Premium vendor
                  </span>
                )}
              </div>
              <dl className="mt-3 grid grid-cols-[120px_1fr] gap-y-2 text-sm">
                <dt className="text-gray-500">Location</dt>
                <dd className="text-gray-800">{v.location}</dd>
                {v.cuisines?.length > 0 && (
                  <>
                    <dt className="text-gray-500">Cuisines</dt>
                    <dd className="text-gray-800">{v.cuisines.join(", ")}</dd>
                  </>
                )}
                {v.reviewCount > 0 && (
                  <>
                    <dt className="text-gray-500">Rating</dt>
                    <dd className="text-gray-800">
                      {v.rating} ({v.reviewCount} reviews)
                    </dd>
                  </>
                )}
                {v.deliveryTime && (
                  <>
                    <dt className="text-gray-500">Delivery</dt>
                    <dd className="text-gray-800">{v.deliveryTime}</dd>
                  </>
                )}
                {v.minOrder !== undefined && (
                  <>
                    <dt className="text-gray-500">Minimum order</dt>
                    <dd className="text-gray-800">{formatBDT(v.minOrder)}</dd>
                  </>
                )}
              </dl>
            </section>

            <OrderSection item={item} />
          </div>
        </div>
      </div>
    </div>
  );
}
