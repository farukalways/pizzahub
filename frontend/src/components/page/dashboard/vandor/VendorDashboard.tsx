"use client";

import { useSearchParams } from "next/navigation";
import ProfileForm from "../shared/ProfileForm";
import AddMenuItem from "./AddMenuItem";
import MyMenuItems from "./MyMenuItems";
import SubscriptionPlans from "./SubscriptionPlans";
import VendorOrders from "./VendorOrders";
import VendorOverview from "./VendorOverview";

/** The right-hand side of the vendor dashboard. The sidebar picks the section with ?tab=... */
export default function VendorDashboard() {
  const tab = useSearchParams().get("tab") ?? "overview";

  switch (tab) {
    case "add-item":
      return <AddMenuItem />;
    case "my-items":
      return <MyMenuItems />;
    case "orders":
      return <VendorOrders />;
    case "subscription":
      return <SubscriptionPlans />;
    case "profile":
      return <ProfileForm />;
    default:
      return <VendorOverview />;
  }
}
