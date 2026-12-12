"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import VendorSidebar from "@/components/dashboard/vendor/VendorSidebar";
import { muted } from "@/components/dashboard/vendor/styles";

export default function VendorLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const role = (session?.user as { role?: string } | undefined)?.role;
  const isVendor = role?.toLowerCase() === "vendor";

  useEffect(() => {
    // লগইন চেক করে (private)/layout, এখানে শুধু role চেক
    if (!isPending && session && !isVendor) router.replace("/");
  }, [isPending, session, isVendor, router]);

  if (isPending || !isVendor) {
    return <p className={`p-10 text-center ${muted}`}>Checking access...</p>;
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0F0F11]">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 p-4 md:flex-row">
        <VendorSidebar />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
