"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { label: "Overview", href: "/admin/dashboard/overview" },
  { label: "Manage Users", href: "/admin/dashboard/users" },
  { label: "Total Vendors", href: "/admin/dashboard/total-vendors" },
  { label: "Manage Items", href: "/admin/dashboard/menu-items" },
  { label: "Transactions", href: "/admin/dashboard/transactions" },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 shrink-0 bg-slate-900 text-slate-100 flex flex-col p-5">
      <div className="mb-8 px-2">
        <p className="text-xs uppercase tracking-wider text-slate-400">
          PizzaHub
        </p>
        <h2 className="text-lg font-bold text-white">Admin Panel</h2>
      </div>

      <nav className="flex flex-col gap-1.5">
        {navLinks.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
