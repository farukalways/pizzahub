"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  PlusCircle,
  UtensilsCrossed,
  ClipboardList,
  CreditCard,
  UserCircle,
  Users,
  ReceiptText,
  Menu,
  X,
  LogOut,
  type LucideIcon,
} from "lucide-react";
import { authClient } from "@/lib/authClient";

type Role = "admin" | "vendor" | "customer";

type NavItem = { label: string; href: string; icon: LucideIcon };

/* ---------- Role-based navigation (add/remove links here) ---------- */
const NAV: Record<Role, NavItem[]> = {
  vendor: [
    { label: "Overview", href: "/dashboard/vendor", icon: LayoutDashboard },
    {
      label: "Add menu item",
      href: "/dashboard/vendor/add-item",
      icon: PlusCircle,
    },
    {
      label: "My menu items",
      href: "/dashboard/vendor/my-items",
      icon: UtensilsCrossed,
    },
    {
      label: "Customer orders",
      href: "/dashboard/vendor/orders",
      icon: ClipboardList,
    },
    {
      label: "Subscription",
      href: "/dashboard/vendor/subscription",
      icon: CreditCard,
    },
    { label: "Profile", href: "/dashboard/vendor/profile", icon: UserCircle },
  ],
  customer: [
    { label: "Overview", href: "/dashboard/customer", icon: LayoutDashboard },
    {
      label: "My orders",
      href: "/dashboard/customer/orders",
      icon: ClipboardList,
    },
    { label: "Profile", href: "/dashboard/customer/profile", icon: UserCircle },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Manage users", href: "/dashboard/admin/users", icon: Users },
    {
      label: "Manage menu items",
      href: "/dashboard/admin/menu-items",
      icon: UtensilsCrossed,
    },
    {
      label: "Transactions",
      href: "/dashboard/admin/transactions",
      icon: ReceiptText,
    },
  ],
};

const ROLE_LABEL: Record<Role, string> = {
  admin: "Admin",
  vendor: "Vendor",
  customer: "Customer",
};

const isRole = (v: unknown): v is Role =>
  v === "admin" || v === "vendor" || v === "customer";

export default function Dashboard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();

  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  const setOpen = (value: boolean) => setOpenAt(value ? pathname : null);

  const user = session?.user as
    | (NonNullable<typeof session>["user"] & {
        role?: string;
        blocked?: boolean;
      })
    | undefined;
  const role = isRole(user?.role) ? user.role : undefined;

  // Redirects (UX only — always re-check role on the server/API too)
  useEffect(() => {
    if (isPending) return;
    if (!user) return router.replace("/login");
    if (!role) return router.replace("/");
    // Vendor opening /dashboard/admin/... etc. → send to own dashboard
    const section = pathname.split("/")[2]; // /dashboard/<section>
    if (isRole(section) && section !== role)
      router.replace(`/dashboard/${role}`);
    if (pathname === "/dashboard") router.replace(`/dashboard/${role}`);
  }, [isPending, user, role, pathname, router]);

  if (isPending || !user || !role) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#F6F7F3] text-sm text-neutral-500">
        Loading your dashboard…
      </div>
    );
  }

  if (user.blocked) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#F6F7F3] p-6">
        <div className="max-w-sm rounded-lg border border-neutral-200 bg-white p-6 text-center">
          <h1 className="text-lg font-semibold text-neutral-900">
            Account blocked
          </h1>
          <p className="mt-2 text-sm text-neutral-600">
            An admin has blocked this account, so dashboard features are
            unavailable.
          </p>
          <button
            onClick={() =>
              authClient.signOut().then(() => router.replace("/login"))
            }
            className="mt-4 rounded-md bg-[#1E3A2B] px-4 py-2 text-sm font-medium text-white hover:bg-[#16301F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A2B]"
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }

  const items = NAV[role];
  const homeHref = `/dashboard/${role}`;

  const isActive = (href: string) =>
    href === homeHref ? pathname === href : pathname.startsWith(href);

  const sidebar = (
    <div className="flex h-full flex-col bg-[#1E3A2B] text-[#DCE8DF]">
      <div className="flex h-16 items-center justify-between px-5">
        <Link
          href="/"
          className="text-lg font-semibold tracking-tight text-white"
        >
          FoodHub
        </Link>
        <button
          className="rounded p-1 text-[#DCE8DF] lg:hidden focus-visible:outline-2 focus-visible:outline-white"
          onClick={() => setOpen(false)}
          aria-label="Close menu"
        >
          <X size={20} />
        </button>
      </div>

      <nav
        className="flex-1 space-y-1 overflow-y-auto px-3 py-2"
        aria-label="Dashboard"
      >
        {items.map(({ label, href, icon: Icon }) => {
          const active = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors  focus-visible:outline-2 focus-visible:outline-white ${
                active
                  ? "bg-[#F6F7F3] font-medium text-[#1E3A2B]"
                  : "hover:bg-white/10"
              }`}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <p className="truncate text-sm font-medium text-white">{user.name}</p>
        <p className="truncate text-xs text-[#DCE8DF]/70">{user.email}</p>
        <button
          onClick={() =>
            authClient.signOut().then(() => router.replace("/login"))
          }
          className="mt-3 flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-white/10  focus-visible:outline-2 focus-visible:outline-white"
        >
          <LogOut size={16} /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F7F3] text-neutral-900">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 lg:block">
        {sidebar}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setOpen(false)}
          />
          <aside className="relative h-full w-64">{sidebar}</aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-neutral-200 bg-white/90 px-4 backdrop-blur sm:px-6">
          <button
            className="rounded p-2 text-neutral-700 lg:hidden focus-visible:outline-2 focus-visible:outline-[#1E3A2B]"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
          <h1 className="text-base font-semibold">
            {ROLE_LABEL[role]} dashboard
          </h1>
        </header>

        <main className="p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
