"use client";

import Image from "next/image";
import { useSession } from "@/lib/auth-client";
import { formatDateOnly } from "@/lib/customer-order-api";

export default function CustomerProfilePage() {
  const { data: session, isPending } = useSession();
  const user = session?.user as
    | {
        id?: string;
        name?: string;
        email?: string;
        image?: string;
        role?: string;
        createdAt?: string;
      }
    | undefined;

  if (isPending) {
    return (
      <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white" />
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-6 py-4">
        <h2 className="text-lg font-bold text-slate-900">Customer Profile</h2>
        <p className="text-xs text-slate-500">
          Your personal account details on PizzaHub.
        </p>
      </div>

      <div className="p-6">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          {user?.image ? (
            <Image
              src={user.image}
              alt={user.name || "Customer Avatar"}
              width={64}
              height={64}
              className="h-16 w-16 rounded-full border border-slate-200 object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-xl font-bold text-[#E63946]">
              {(user?.name || user?.email || "C").charAt(0).toUpperCase()}
            </div>
          )}

          <div>
            <h3 className="text-xl font-bold text-slate-900">
              {user?.name || "Customer"}
            </h3>
            <p className="text-sm text-slate-600">{user?.email || "—"}</p>
            <span className="mt-1 inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold capitalize text-emerald-700">
              {user?.role || "customer"}
            </span>
          </div>
        </div>

        <dl className="mt-6 grid gap-4 border-t border-slate-100 pt-6 text-sm sm:grid-cols-2">
          <div className="rounded-lg bg-slate-50 p-4">
            <dt className="text-xs font-semibold uppercase text-slate-500">
              Full Name
            </dt>
            <dd className="mt-1 font-medium text-slate-900">
              {user?.name || "Not provided"}
            </dd>
          </div>

          <div className="rounded-lg bg-slate-50 p-4">
            <dt className="text-xs font-semibold uppercase text-slate-500">
              Email Address
            </dt>
            <dd className="mt-1 font-medium text-slate-900">
              {user?.email || "Not provided"}
            </dd>
          </div>

          <div className="rounded-lg bg-slate-50 p-4">
            <dt className="text-xs font-semibold uppercase text-slate-500">
              Account Role
            </dt>
            <dd className="mt-1 font-medium capitalize text-slate-900">
              {user?.role || "customer"}
            </dd>
          </div>

          <div className="rounded-lg bg-slate-50 p-4">
            <dt className="text-xs font-semibold uppercase text-slate-500">
              Member Since
            </dt>
            <dd className="mt-1 font-medium text-slate-900">
              {formatDateOnly(user?.createdAt)}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
