"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const links = [
  { href: "/vendor/dashboard/vendor-overview", label: "Overview" },
  { href: "/vendor/dashboard/add-menu-item", label: "Add Menu Item" },
  { href: "/vendor/dashboard/menu-items", label: "My Menu Items" },
  { href: "/vendor/dashboard/customer-orders", label: "Customer Orders" },
  { href: "/vendor/dashboard/profile", label: "Profile" },
];

const activeClass = "bg-blue-600 text-white";
const idleClass = "text-slate-300 hover:bg-slate-800 hover:text-white";

export default function VendorSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };
  return (
    <aside className="flex flex-col bg-slate-900 p-5 text-slate-100 md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:self-start md:overflow-y-auto">
      <div className="mb-8 px-2">
        <p className="text-xs uppercase tracking-wider text-slate-400">
          PizzaHub
        </p>
        <h2 className="text-lg font-bold text-white">Vendor Panel</h2>
      </div>

      <nav className="flex gap-1.5 overflow-x-auto md:flex-col md:overflow-x-visible">
        {links.map((link) => {
          const active =
            pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`whitespace-nowrap rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                active ? activeClass : idleClass
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-1.5 border-t border-slate-800 pt-4">
        <Link
          href="/"
          className="rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
        >
          ← Back to Home
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-lg px-3.5 py-2.5 text-left text-sm font-medium text-red-400 transition hover:bg-red-500/10 hover:text-red-300"
        >
          Logout
        </button>
      </div>
    </aside>
  );
}
