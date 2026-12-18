"use client";

import PrivateRouteError from "@/components/dashboard/PrivateRouteError";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <PrivateRouteError
      error={error}
      reset={reset}
      portalName="Admin"
      dashboardHref="/admin/dashboard"
    />
  );
}
