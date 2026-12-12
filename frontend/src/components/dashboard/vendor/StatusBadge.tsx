import type { ApprovalStatus } from "@/lib/vendor-api";

const styles: Record<ApprovalStatus, string> = {
  pending: "bg-[#FEF3C7] text-[#D97706] dark:bg-[#33260D] dark:text-[#FBBF24]",
  approved: "bg-[#DCFCE7] text-[#16A34A] dark:bg-[#12301F] dark:text-[#4ADE80]",
  rejected: "bg-[#FEE2E2] text-[#DC2626] dark:bg-[#3A1619] dark:text-[#F87171]",
};

export default function StatusBadge({ status }: { status: ApprovalStatus }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${styles[status]}`}>
      {status}
    </span>
  );
}
