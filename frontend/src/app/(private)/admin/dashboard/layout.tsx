"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import AdminSidebar from "@/components/dashboard/admin/AdminSidebar";

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const role = (session?.user as { role?: string } | undefined)?.role;
  const isAuthorized = Boolean(session && role === "admin");

  useEffect(() => {
    if (!isPending && session && role && role !== "admin") {
      router.replace("/");
    }
  }, [session, role, isPending, router]);

  return (
    <div className="flex min-h-screen bg-slate-100">
      <AdminSidebar />
      <main className="flex-1 p-6 md:p-8">
        {isPending ? (
          <div className="flex h-64 items-center justify-center text-sm text-slate-500">
            Verifying admin access...
          </div>
        ) : isAuthorized ? (
          children
        ) : null}
      </main>
    </div>
  );
}
