"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import MenuItemForm from "@/components/dashboard/vendor/MenuItemForm";
import {
  FREE_PLAN_LIMIT,
  isPremium,
  vendorApi,
  type MenuItemInput,
  type VendorOverview,
} from "@/lib/vendor-api";
import {
  card,
  errorBox,
  heading,
  muted,
  warningBox,
} from "@/components/dashboard/vendor/styles";

export default function AddMenuItemPage() {
  const router = useRouter();
  const [overview, setOverview] = useState<VendorOverview | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    vendorApi
      .getOverview()
      .then(setOverview)
      .catch((err: Error) => setError(err.message));
  }, []);

  if (error) return <p className={errorBox}>{error}</p>;
  if (!overview) return <p className={muted}>Loading...</p>;

  const limitReached =
    !isPremium(overview.subscriptionPlan) &&
    overview.activeMenuItems >= FREE_PLAN_LIMIT;

  const handleCreate = async (values: MenuItemInput) => {
    await vendorApi.createMenuItem(values);
    router.push("/vendor/menu");
  };

  return (
    <section className="space-y-4">
      <h1 className={`text-2xl font-bold ${heading}`}>Add Menu Item</h1>
      {limitReached && (
        <p className={warningBox}>
          Free plan এ সর্বোচ্চ {FREE_PLAN_LIMIT}টি active item রাখা যায়। নতুন
          item যোগ করতে Premium নিন অথবা একটি item unavailable করুন।
        </p>
      )}
      <p className={`text-sm ${muted}`}>
        নতুন item admin approve না করা পর্যন্ত Pending থাকবে।
      </p>
      <div className={`${card} p-5`}>
        <MenuItemForm
          submitLabel="Create Item"
          disabled={limitReached}
          onSubmit={handleCreate}
        />
      </div>
    </section>
  );
}
