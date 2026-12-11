import Link from "next/link";
import PizzaArt from "./PizzaArt";
import Reveal from "./Reveal";

export default function Banner() {
  return (
    <section className="bg-[#FFF1F2] dark:bg-[#2A1518]">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
        <Reveal className="text-center lg:text-left">
          <h1 className="text-4xl font-extrabold leading-tight text-[#18181B] sm:text-5xl dark:text-[#FAFAFA]">
            Hot &amp; Fresh Pizza <span className="text-[#E63946] dark:text-[#FF6B75]">Delivered</span> to Your Door
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-lg text-[#475569] lg:mx-0 dark:text-[#CBD5E1]">
            Discover local pizza shops, pick your favorites and track your order from the oven to your doorstep.
          </p>
          <Link
            href="/menu"
            className="mt-8 inline-block rounded-lg bg-[#E63946] px-6 py-3 font-semibold text-[#FFFFFF] transition-colors hover:bg-[#D62839]"
          >
            Explore Pizza Menu
          </Link>
        </Reveal>

        <Reveal delay={0.15} className="mx-auto w-full max-w-sm lg:max-w-md">
          <PizzaArt />
        </Reveal>
      </div>
    </section>
  );
}
