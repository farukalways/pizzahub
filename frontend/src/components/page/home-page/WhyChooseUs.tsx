import { Clock, ShieldCheck, Store, Truck } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

const benefits = [
  { Icon: Store, title: "Local Restaurants", text: "Order from pizza shops in your own neighbourhood." },
  { Icon: Truck, title: "Doorstep Delivery", text: "Choose your delivery date and address when you order." },
  { Icon: Clock, title: "Order Tracking", text: "Follow your order status from pending to delivered." },
  { Icon: ShieldCheck, title: "Reviewed Menus", text: "Published items are reviewed and managed by our admins." },
];

export default function WhyChooseUs() {
  return (
    <section className="bg-[#FFF1F2] dark:bg-[#2A1518]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionHeading title="Why Choose PizzaHub?" subtitle="Everything you need for an easy pizza night." />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map(({ Icon, title, text }, index) => (
            <Reveal key={title} delay={index * 0.08} className="h-full">
              <div className="h-full rounded-xl bg-[#FFFFFF] p-6 text-center dark:bg-[#18181B]">
                <Icon className="mx-auto size-10 text-[#E63946] dark:text-[#FF6B75]" />
                <h3 className="mt-4 font-semibold text-[#18181B] dark:text-[#FAFAFA]">{title}</h3>
                <p className="mt-2 text-sm text-[#475569] dark:text-[#CBD5E1]">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
