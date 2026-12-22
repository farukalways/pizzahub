"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "@/lib/auth-client";
import { fetchMyOrders } from "@/lib/customer-order-api";

export default function CustomerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user as
    | { id?: string; name?: string; email?: string; role?: string }
    | undefined;

  const [orderCount, setOrderCount] = useState<number>(0);

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace(
        `/register?callbackUrl=${encodeURIComponent(
          pathname || "/customer/dashboard/overview",
        )}`,
      );
      return;
    }

    if (user.role === "vendor") {
      router.replace("/vendor/dashboard");
      return;
    }

    if (user.role === "admin") {
      router.replace("/admin/dashboard");
      return;
    }

    fetchMyOrders()
      .then((list) => setOrderCount(list.length))
      .catch(() => {});
  }, [isPending, user, pathname, router]);

  const handleLogout = async () => {
    await signOut();
    router.replace("/register");
  };

  if (isPending || !user) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-8 w-56 animate-pulse rounded bg-slate-200" />
        <div className="mt-6 grid gap-6 md:grid-cols-12">
          <div className="h-72 animate-pulse rounded-xl bg-slate-200 md:col-span-3" />
          <div className="h-72 animate-pulse rounded-xl bg-slate-200 md:col-span-9" />
        </div>
      </main>
    );
  }

  const isOverview = pathname === "/customer/dashboard/overview";
  const isOrders = pathname === "/customer/dashboard/my-orders";
  const isProfile = pathname === "/customer/dashboard/profile";

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Customer Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Welcome{user?.name ? `, ${user.name}` : ""} — manage your orders and
            account.
          </p>
        </div>

        <Link
          href="/browse-menu"
          className="inline-flex items-center justify-center rounded-lg bg-[#E63946] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-95"
        >
          Browse Menu
        </Link>
      </div>

      {/* Left Sidebar + Active Page Content */}
      <div className="grid gap-6 md:grid-cols-12">
        <aside className="md:col-span-3">
          <nav
            aria-label="Customer Dashboard Sections"
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-2 shadow-sm md:min-h-[calc(100vh-11rem)]"
          >
            {/* উপরের লিংকসমূহ: Overview & My Orders */}
            <ul className="flex gap-2 md:flex-col md:gap-1">
              <li>
                <Link
                  href="/customer/dashboard/overview"
                  className={`flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                    isOverview
                      ? "bg-[#E63946] text-white"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <span>Overview</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      isOverview
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {orderCount}
                  </span>
                </Link>
              </li>

              <li>
                <Link
                  href="/customer/dashboard/my-orders"
                  className={`flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                    isOrders
                      ? "bg-[#E63946] text-white"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <span>My Orders</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      isOrders
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {orderCount}
                  </span>
                </Link>
              </li>
            </ul>

            {/* নিচের বাটনসমূহ: Profile & Logout */}
            <ul className="mt-2 flex gap-2 border-t border-slate-100 pt-2 md:mt-auto md:flex-col md:gap-1">
              <li>
                <Link
                  href="/customer/dashboard/profile"
                  className={`flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                    isProfile
                      ? "bg-[#E63946] text-white"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <span>Profile</span>
                </Link>
              </li>

              <li>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                >
                  <span>Logout</span>
                </button>
              </li>
            </ul>
          </nav>
        </aside>

        <section className="md:col-span-9">{children}</section>
      </div>
    </main>
  );
}
