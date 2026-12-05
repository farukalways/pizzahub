"use client";

import { useSearchParams } from "next/navigation";
import AdminOverview from "./AdminOverview";
import ManageMenuItems from "./ManageMenuItems";
import ManageUsers from "./ManageUsers";
import Transactions from "./Transactions";

/** The right-hand side of the admin dashboard. The sidebar picks the section with ?tab=... */
export default function AdminDashboard() {
  const tab = useSearchParams().get("tab") ?? "overview";

  switch (tab) {
    case "users":
      return <ManageUsers />;
    case "menu-items":
      return <ManageMenuItems />;
    case "transactions":
      return <Transactions />;
    default:
      return <AdminOverview />;
  }
}
