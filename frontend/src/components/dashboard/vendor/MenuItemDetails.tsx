import { getStatus, type MenuItem } from "@/lib/vendor-api";
import StatusBadge from "./StatusBadge";
import { body, heading, muted, price } from "./styles";

export default function MenuItemDetails({ item }: { item: MenuItem }) {
  return (
    <div className="space-y-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={item.imageUrl} alt={item.name} className="h-56 w-full rounded-lg object-cover" />

      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={getStatus(item)} />
        <span className={`text-sm ${muted}`}>
          {item.categoryName} · {item.isAvailable ? "Available" : "Unavailable"}
          {item.isSpicy && " · Spicy"}
          {item.isVegetarian && " · Vegetarian"}
        </span>
      </div>

      <p className={body}>{item.description}</p>

      <div>
        <h3 className={`font-semibold ${heading}`}>Sizes</h3>
        {item.sizes.map((size) => (
          <p key={size.label} className={`flex justify-between text-sm ${body}`}>
            <span>{size.label}</span>
            <span className={price}>৳{size.price}</span>
          </p>
        ))}
      </div>

      {item.addons?.length > 0 && (
        <div>
          <h3 className={`font-semibold ${heading}`}>Addons</h3>
          {item.addons.map((addon) => (
            <p key={addon.name} className={`flex justify-between text-sm ${body}`}>
              <span>{addon.name}</span>
              <span className={price}>+৳{addon.price}</span>
            </p>
          ))}
        </div>
      )}

      <p className={`text-sm ${muted}`}>
        Sold: {item.totalSold ?? 0} · Rating: {item.rating?.average ?? 0} (
        {item.rating?.totalReviews ?? 0} reviews)
      </p>
    </div>
  );
}
