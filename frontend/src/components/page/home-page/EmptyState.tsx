export default function EmptyState({ message }: { message: string }) {
  return (
    <p className="rounded-xl border border-dashed border-[#E2E8F0] p-8 text-center text-[#64748B] dark:border-[#2E2E33] dark:text-[#94A3B8]">
      {message}
    </p>
  );
}
