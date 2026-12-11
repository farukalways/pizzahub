import { getList } from "@/lib/api";
import type { MenuItem } from "@/types/home";
import EmptyState from "./EmptyState";
import MenuItemCard from "./MenuItemCard";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

export default async function FeaturedItems() {
  const items = await getList<MenuItem>("/api/menu-items/featured?limit=6");

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <SectionHeading title="Featured Menu Items" subtitle="Hand-picked dishes from restaurants near you." />

      {items.length === 0 ? (
        <EmptyState message="No featured items yet. Please check back soon." />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => (
            <Reveal key={item._id} delay={(index % 3) * 0.08} className="h-full">
              <MenuItemCard item={item} />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}
