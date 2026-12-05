"use client";

import { useEffect, useState } from "react";
import { createCheckoutSession, getSubscription } from "@/services/vendor";
import { fmtDate } from "@/lib/format";
import type { Subscription } from "@/types/vendor";

const FREE = [
  "Max 3 active menu items",
  "Basic vendor dashboard",
  "Order management",
];
const PREMIUM = [
  "Unlimited active items",
  "Premium vendor badge",
  "Featured menu placement",
  "All Free features",
];

export default function SubscriptionPlans() {
  const [sub, setSub] = useState<Subscription | null>(null);
  const [tick, setTick] = useState(0);
  const [upgrading, setUpgrading] = useState(false);
  const [notice, setNotice] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    getSubscription()
      .then((s) => active && setSub(s))
      .catch(
        (e: Error) => active && setNotice({ type: "error", text: e.message }),
      );
    return () => {
      active = false;
    };
  }, [tick]);

  async function upgrade() {
    setUpgrading(true);
    setNotice(null);
    try {
      const { url } = await createCheckoutSession();
      if (url) {
        window.location.assign(url); // Stripe Checkout (real API)
        return;
      }
      setNotice({ type: "ok", text: "You're now on the Premium plan." }); // mock only
      setTick((t) => t + 1);
    } catch (e) {
      setNotice({ type: "error", text: (e as Error).message });
    } finally {
      setUpgrading(false);
    }
  }

  if (!sub) {
    return notice ? (
      <p role="alert" className="rounded-md bg-red-50 p-4 text-sm text-red-800">
        {notice.text}
      </p>
    ) : (
      <p className="text-sm text-neutral-600">Loading subscription…</p>
    );
  }

  const isPremium = sub.plan === "premium" && sub.status === "active";

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold">Subscription</h2>
        <p className="mt-1 text-sm text-neutral-600">
          You are on the{" "}
          <strong className="capitalize">
            {isPremium ? "Premium" : "Free"}
          </strong>{" "}
          plan.
          {isPremium &&
            sub.currentPeriodEnd &&
            ` Renews or ends on ${fmtDate(sub.currentPeriodEnd)}.`}
          {sub.status === "cancelled" &&
            sub.currentPeriodEnd &&
            ` Premium was cancelled and ends on ${fmtDate(sub.currentPeriodEnd)}.`}
          {sub.status === "expired" && " Your Premium plan has expired."}
        </p>
      </div>

      {notice && (
        <p
          role={notice.type === "error" ? "alert" : "status"}
          className={`rounded-md p-3 text-sm ${notice.type === "ok" ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-800"}`}
        >
          {notice.text}
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <section
          className={`rounded-lg border bg-white p-5 ${!isPremium ? "border-[#1E3A2B] ring-1 ring-[#1E3A2B]" : "border-neutral-200"}`}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Free</h3>
            {!isPremium && (
              <span className="rounded-full bg-[#1E3A2B] px-2.5 py-0.5 text-xs font-medium text-white">
                Current plan
              </span>
            )}
          </div>
          <ul className="mt-4 space-y-2 text-sm">
            {FREE.map((f) => (
              <li key={f}>✓ {f}</li>
            ))}
          </ul>
        </section>

        <section
          className={`rounded-lg border bg-white p-5 ${isPremium ? "border-[#1E3A2B] ring-1 ring-[#1E3A2B]" : "border-neutral-200"}`}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Premium</h3>
            {isPremium && (
              <span className="rounded-full bg-[#1E3A2B] px-2.5 py-0.5 text-xs font-medium text-white">
                Current plan
              </span>
            )}
          </div>
          <ul className="mt-4 space-y-2 text-sm">
            {PREMIUM.map((f) => (
              <li key={f}>✓ {f}</li>
            ))}
          </ul>
          {isPremium ? (
            <p className="mt-5 inline-block rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-900">
              ★ Premium vendor
            </p>
          ) : (
            <button
              onClick={upgrade}
              disabled={upgrading}
              className="mt-5 rounded-md bg-[#1E3A2B] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#16301F] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A2B]"
            >
              {upgrading ? "Please wait…" : "Upgrade to Premium"}
            </button>
          )}
        </section>
      </div>
    </div>
  );
}
