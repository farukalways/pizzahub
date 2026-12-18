"use client";

import PrivateRouteError from "@/components/dashboard/PrivateRouteError";

export default function CustomerError({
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
      portalName="Customer"
      dashboardHref="/customer/dashboard/overview"
    />
  );
}
