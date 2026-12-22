"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const navLinks = [
  { label: "Overview", href: "/admin/dashboard/overview" },
  { label: "Manage Users", href: "/admin/dashboard/users" },
  { label: "Total Vendors", href: "/admin/dashboard/total-vendors" },
  { label: "Manage Items", href: "/admin/dashboard/menu-items" },
  { label: "Transactions", href: "/admin/dashboard/transactions" },
  { label: "Profile", href: "/admin/dashboard/profile" },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const linkClass = (href: string) =>
    `rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
      pathname === href || pathname.startsWith(`${href}/`)
        ? "bg-blue-600 text-white"
        : "text-slate-300 hover:bg-slate-800 hover:text-white"
    }`;

  const handleLogout = async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <aside className="w-64 shrink-0 min-h-screen bg-slate-900 text-slate-100 flex flex-col p-5">
      <div className="mb-8 px-2">
        <p className="text-xs uppercase tracking-wider text-slate-400">
          PizzaHub
        </p>
        <h2 className="text-lg font-bold text-white">Admin Panel</h2>
      </div>

      <nav className="flex flex-col gap-1.5">
        {navLinks.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={linkClass(item.href)}
          >
            {item.label}
          </Link>
        ))}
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
