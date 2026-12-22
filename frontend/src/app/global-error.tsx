"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global application error:", error);
  }, [error]);

  const isUnauthorized = /401|unauthorized|session|sign in/i.test(
    error?.message || "",
  );

  const title = isUnauthorized
    ? "Session Expired or Unauthorized"
    : "Something Went Wrong";

  const description = isUnauthorized
    ? "Your session may have expired. Please sign in again or reload the page."
    : error?.message ||
      "An unexpected error occurred across PizzaHub. Please try again.";

  return (
    <html lang="en">
      <body className="min-h-screen bg-[#FAFAFA] text-slate-900 antialiased dark:bg-[#0F0F11] dark:text-slate-100">
        <main className="flex min-h-screen items-center justify-center px-4 py-12">
          <div className="w-full max-w-lg rounded-2xl border border-rose-200 bg-white p-6 shadow-sm dark:border-rose-900/60 dark:bg-slate-900 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-lg font-extrabold text-[#E63946] dark:bg-rose-950/60">
                !
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#E63946]">
                  PizzaHub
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
                <a
                  href="/register"
                  className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Sign In
                </a>
              ) : (
                <Link
                  href="/"
                  className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Go Home
                </Link>
              )}
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
