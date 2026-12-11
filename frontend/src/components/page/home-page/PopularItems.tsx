import { getList } from "@/lib/api";
import type { MenuItem } from "@/types/home";
import MenuItemCard from "./MenuItemCard";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

export default async function PopularItems() {
  const items = await getList<MenuItem>("/api/menu-items/popular?limit=4");
  if (items.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <SectionHeading title="Top Popular Items" subtitle="What our customers order the most." />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item, index) => (
          <Reveal key={item._id} delay={index * 0.08} className="h-full">
            <MenuItemCard item={item} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
