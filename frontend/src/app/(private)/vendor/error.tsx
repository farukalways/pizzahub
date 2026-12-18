"use client";

import PrivateRouteError from "@/components/dashboard/PrivateRouteError";

export default function VendorError({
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
      portalName="Vendor"
      dashboardHref="/vendor/dashboard"
    />
  );
}
