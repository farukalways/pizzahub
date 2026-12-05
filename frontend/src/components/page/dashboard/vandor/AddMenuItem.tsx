"use client";

import { useEffect, useState } from "react";
import { createMenuItem, getVendorOverview } from "@/services/vendor";
import { FREE_PLAN_LIMIT, type VendorOverview } from "@/types/vendor";
import MenuItemForm from "./MenuItemForm";

export default function AddMenuItem() {
  const [overview, setOverview] = useState<VendorOverview | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let active = true;
    getVendorOverview()
      .then((d) => active && setOverview(d))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [tick]);

  return (
    <div className="max-w-xl space-y-4 rounded-lg border border-neutral-200 bg-white p-5">
      <div>
        <h2 className="text-xl font-semibold">Add menu item</h2>
        <p className="mt-1 text-sm text-neutral-600">
          New items stay Pending until an admin approves them.
        </p>
        {overview?.plan === "free" && (
          <p className="mt-2 text-sm text-neutral-700">
            Free plan: <strong>{overview.activeItems}</strong> of{" "}
            {FREE_PLAN_LIMIT} active items used.
          </p>
        )}
      </div>

      <MenuItemForm
        submitLabel="Add item"
        successMessage="Menu item submitted. It will appear to customers once an admin approves it."
        resetOnSuccess
        onSubmit={async (values) => {
          await createMenuItem(values);
          setTick((t) => t + 1);
        }}
      />
    </div>
  );
}
