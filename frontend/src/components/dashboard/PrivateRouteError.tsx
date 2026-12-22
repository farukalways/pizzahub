"use client";

import { useEffect } from "react";
import Link from "next/link";

interface PrivateRouteErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
  portalName: "Admin" | "Vendor" | "Customer";
  dashboardHref: string;
}

export default function PrivateRouteError({
  error,
  reset,
  portalName,
  dashboardHref,
}: PrivateRouteErrorProps) {
  useEffect(() => {
    console.error(`${portalName} route error:`, error);
  }, [error, portalName]);

  const isUnauthorized = /401|unauthorized|session|sign in/i.test(
    error?.message || "",
  );
  const isForbidden = /403|forbidden|role|access/i.test(error?.message || "");

  const title = isUnauthorized
    ? "Session Expired or Unauthorized"
    : isForbidden
      ? "Access Restricted"
      : `${portalName} Workspace Error`;

  const description = isUnauthorized
    ? "Your session may have expired. Please sign in again to continue."
    : isForbidden
      ? `You do not have permission to view this ${portalName.toLowerCase()} resource.`
      : error?.message ||
        "Something went wrong while loading this page. Please try again.";

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg rounded-2xl border border-rose-200 bg-white p-6 shadow-sm dark:border-rose-900/60 dark:bg-slate-900 sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-lg font-extrabold text-[#E63946] dark:bg-rose-950/60">
            !
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#E63946]">
              {portalName} Portal
            </p>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              {title}
            </h1>
          </div>
        </div>

        <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 dark:bg-slate-800/70 dark:text-slate-300">
          {description}
        </p>

        {error?.digest && (
          <p className="mt-2 text-xs text-slate-400">
            Reference ID: <code className="font-mono">{error.digest}</code>
          </p>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-lg bg-[#E63946] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-95"
          >
            Try Again
          </button>

          {isUnauthorized ? (
            <Link
              href="/register"
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Sign In
            </Link>
          ) : (
            <Link
              href={dashboardHref}
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Back to {portalName} Dashboard
            </Link>
          )}

          <Link
            href="/browse-menu"
            className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-500 transition hover:text-slate-900 dark:hover:text-white"
          >
            Browse Menu
          </Link>
        </div>
      </div>
    </div>
  );
}
