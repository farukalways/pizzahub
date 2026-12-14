"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  uploadToImgBB,
  vendorApi,
  type Category,
  type MenuItem,
  type MenuItemInput,
} from "@/lib/vendor-api";
import {
  body,
  btnCancel,
  btnPrimary,
  btnSecondary,
  errorBox,
  heading,
  input,
  muted,
} from "./styles";

interface Row {
  id: string;
  name: string;
  price: string;
}

interface Props {
  item?: MenuItem; // দিলে edit mode
  submitLabel: string;
  disabled?: boolean;
  onSubmit: (values: MenuItemInput) => Promise<void>;
  onCancel?: () => void;
}

const newRow = (name = "", price: number | string = ""): Row => ({
  id: Math.random().toString(36).slice(2),
  name,
  price: String(price),
});

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export default function MenuItemForm({
  item,
  submitLabel,
  disabled,
  onSubmit,
  onCancel,
}: Props) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState(item?.categoryId ?? "");
  const [name, setName] = useState(item?.name ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [area, setArea] = useState(item?.location?.area ?? "");
  const [city, setCity] = useState(item?.location?.city ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [sizes, setSizes] = useState<Row[]>(() =>
    item?.sizes?.length
      ? item.sizes.map((s) => newRow(s.label, s.price))
      : [newRow("Regular (8 inch)")],
  );
  const [addons, setAddons] = useState<Row[]>(
    () => item?.addons?.map((a) => newRow(a.name, a.price)) ?? [],
  );
  const [isSpicy, setIsSpicy] = useState(item?.isSpicy ?? false);
  const [isVegetarian, setIsVegetarian] = useState(item?.isVegetarian ?? false);
  const [isAvailable, setIsAvailable] = useState(item?.isAvailable ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    vendorApi
      .getCategories()
      .then(setCategories)
      .catch((err: Error) => setError(`Category load failed: ${err.message}`));
  }, []);

  const validate = (): string => {
    if (!categories.some((c) => c._id === categoryId))
      return "Category সিলেক্ট করুন";
    if (!name.trim()) return "Item name দিন";
    if (!description.trim()) return "Description দিন";
    if (!area.trim()) return "Area দিন";
    if (!city.trim()) return "City দিন";
    if (!file && !item?.imageUrl) return "Item image দিন";
    if (file && !file.type.startsWith("image/")) return "শুধু image ফাইল দিন";
    if (file && file.size > MAX_IMAGE_SIZE) return "Image 5MB এর কম হতে হবে";
    if (!sizes.length) return "অন্তত একটি size দিন";
    if (sizes.some((s) => !s.name.trim() || !(Number(s.price) > 0)))
      return "প্রতিটি size এর label ও সঠিক price দিন";
    if (
      addons.some(
        (a) => !a.name.trim() || a.price === "" || !(Number(a.price) >= 0),
      )
    )
      return "প্রতিটি addon এর name ও সঠিক price দিন";
    return "";
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const message = validate();
    if (message) return setError(message);

    setError("");
    setSaving(true);
    try {
      const category = categories.find((c) => c._id === categoryId)!;
      const imageUrl = file ? await uploadToImgBB(file) : item!.imageUrl;
      const sizeList = sizes.map((s) => ({
        label: s.name.trim(),
        price: Number(s.price),
      }));

      const price = Math.min(...sizeList.map((s) => s.price));

      await onSubmit({
        categoryId,
        categoryName: category.name,
        categorySlug: category.slug,
        name: name.trim(),
        description: description.trim(),
        price,
        area: area.trim(),
        city: city.trim(),
        imageUrl,
        sizes: sizeList,
        addons: addons.map((a) => ({
          name: a.name.trim(),
          price: Number(a.price),
        })),
        isSpicy,
        isVegetarian,
        isAvailable,
      } as MenuItemInput);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  console.log(categories);

  const renderRows = (
    title: string,
    placeholder: string,
    rows: Row[],
    setRows: (rows: Row[]) => void,
    min: number,
  ) => {
    const update = (id: string, patch: Partial<Row>) =>
      setRows(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));

    return (
      <fieldset className="space-y-2">
        <legend className={`text-sm font-medium ${heading}`}>{title}</legend>
        {rows.map((row) => (
          <div key={row.id} className="flex gap-2">
            <input
              className={input}
              placeholder={placeholder}
              aria-label={`${title} name`}
              value={row.name}
              onChange={(e) => update(row.id, { name: e.target.value })}
            />
            <input
              className={`${input} max-w-28`}
              type="number"
              min="0"
              placeholder="Price"
              aria-label={`${title} price`}
              value={row.price}
              onChange={(e) => update(row.id, { price: e.target.value })}
            />
            <button
              type="button"
              className={btnCancel}
              disabled={rows.length <= min}
              onClick={() => setRows(rows.filter((r) => r.id !== row.id))}
              aria-label="Remove"
            >
              ✕
            </button>
          </div>
        ))}
        <button
          type="button"
          className={btnSecondary}
          onClick={() => setRows([...rows, newRow()])}
        >
          + Add
        </button>
      </fieldset>
    );
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {error && <p className={errorBox}>{error}</p>}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={`space-y-1 text-sm font-medium ${heading}`}>
          <span>Item Name *</span>
          <input
            className={input}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>

        <label className={`space-y-1 text-sm font-medium ${heading}`}>
          <span>Category *</span>
          <select
            className={input}
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">Select category</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={`space-y-1 text-sm font-medium ${heading}`}>
          <span>Area *</span>
          <input
            className={input}
            placeholder="e.g. Dhanmondi"
            value={area}
            onChange={(e) => setArea(e.target.value)}
          />
        </label>

        <label className={`space-y-1 text-sm font-medium ${heading}`}>
          <span>City *</span>
          <input
            className={input}
            placeholder="e.g. Dhaka"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
        </label>
      </div>

      <label className={`block space-y-1 text-sm font-medium ${heading}`}>
        <span>Description *</span>
        <textarea
          className={input}
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </label>

      <label className={`block space-y-1 text-sm font-medium ${heading}`}>
        <span>Item Image {item ? "(নতুন না দিলে আগেরটাই থাকবে)" : "*"}</span>
        <input
          type="file"
          accept="image/*"
          className={input}
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
        {file && <span className={`block text-xs ${muted}`}>{file.name}</span>}
      </label>

      {renderRows("Sizes *", "Medium (10 inch)", sizes, setSizes, 1)}
      {renderRows("Addons", "Extra Cheese", addons, setAddons, 0)}

      <div className={`flex flex-wrap gap-4 text-sm ${body}`}>
        {[
          { label: "Spicy", checked: isSpicy, set: setIsSpicy },
          { label: "Vegetarian", checked: isVegetarian, set: setIsVegetarian },
          { label: "Available", checked: isAvailable, set: setIsAvailable },
        ].map((box) => (
          <label key={box.label} className="flex items-center gap-2">
            <input
              type="checkbox"
              className="accent-[#E63946]"
              checked={box.checked}
              onChange={(e) => box.set(e.target.checked)}
            />
            {box.label}
          </label>
        ))}
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          className={btnPrimary}
          disabled={saving || disabled}
        >
          {saving ? "Saving..." : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            className={btnCancel}
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
