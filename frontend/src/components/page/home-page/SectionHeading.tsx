import Reveal from "./Reveal";

export default function SectionHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <Reveal className="mb-10 text-center">
      <h2 className="text-2xl font-bold text-[#18181B] sm:text-3xl dark:text-[#FAFAFA]">{title}</h2>
      <p className="mx-auto mt-2 max-w-xl text-[#64748B] dark:text-[#94A3B8]">{subtitle}</p>
    </Reveal>
  );
}
