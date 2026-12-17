"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import UserAvatar from "./UserAvatar";
import { btnCancel, card, errorBox, heading, muted } from "./styles";

const links = [
  { href: "/vendor/dashboard/vendor-overview", label: "Overview" },
  { href: "/vendor/dashboard/add-menu-item", label: "Add Menu Item" },
  { href: "/vendor/dashboard/menu-items", label: "My Menu Items" },
  { href: "/vendor/dashboard/customer-orders", label: "Customer Orders" },
];

const activeClass = "bg-[#E63946] text-[#FFFFFF]";
const idleClass =
  "text-[#475569] hover:bg-[#FFF1F2] dark:text-[#CBD5E1] dark:hover:bg-[#2A1518]";

export default function VendorSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  const user = session?.user;
  const profileActive = pathname === "/vendor/profile";

  const handleLogout = async () => {
    setError("");
    setLoggingOut(true);
    try {
      const { error } = await authClient.signOut();
      if (error) throw new Error(error.message);
      router.replace("/");
      router.refresh();
    } catch {
      setError("Logout failed. আবার চেষ্টা করুন।");
      setLoggingOut(false);
    }
  };

  return (
    <aside
      className={`${card} flex flex-col p-4 md:sticky md:top-4 md:h-[calc(100vh-2rem)] md:w-60 md:shrink-0 md:self-start md:overflow-y-auto`}
    >
      <h2 className={`mb-3 text-lg font-bold ${heading}`}>Vendor Dashboard</h2>
      <nav className="flex gap-2 overflow-x-auto md:flex-col">
        {links.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${
                active ? activeClass : idleClass
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 space-y-2 border-t border-[#E2E8F0] pt-4 md:mt-auto dark:border-[#2E2E33]">
        <Link
          href="/vendor/profile"
          aria-current={profileActive ? "page" : undefined}
          className={`flex items-center gap-3 rounded-lg p-2 ${
            profileActive ? activeClass : idleClass
          }`}
        >
          <UserAvatar name={user?.name} image={user?.image} />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">
              {user?.name ?? "Profile"}
            </span>
            <span
              className={`block truncate text-xs ${profileActive ? "" : muted}`}
            >
              {user?.email}
            </span>
          </span>
        </Link>

        {error && <p className={errorBox}>{error}</p>}

        <button
          type="button"
          className={`${btnCancel} w-full`}
          onClick={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut ? "Logging out..." : "Logout"}
        </button>
      </div>
    </aside>
  );
}
