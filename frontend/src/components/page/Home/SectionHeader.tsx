import type { ReactNode } from "react";

export function SectionHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3 sm:mb-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-gray-800 sm:text-3xl">
          {title}
        </h2>
        {subtitle && <p className="mt-1 max-w-xl text-gray-600">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
