"use client";

import Link from "next/link";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { uploadImage } from "@/services/customer"; // ImgBB upload (shared)
import { CATEGORIES, type MenuItem, type MenuItemInput } from "@/types/vendor";

type Props = {
  initial?: MenuItem;
  submitLabel: string;
  successMessage: string;
  resetOnSuccess?: boolean;
  onSubmit: (values: MenuItemInput) => Promise<void>;
  onCancel?: () => void;
};

const field =
  "mt-1 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1E3A2B]";

export default function MenuItemForm({
  initial,
  submitLabel,
  successMessage,
  resetOnSuccess,
  onSubmit,
  onCancel,
}: Props) {
  const [name, setName] = useState(initial?.name ?? "");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [price, setPrice] = useState(initial ? String(initial.price) : "");
  const [location, setLocation] = useState(initial?.location ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileKey, setFileKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  function onFile(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/") || f.size > 5 * 1024 * 1024) {
      setNotice({
        type: "error",
        text: "Please choose an image file smaller than 5 MB.",
      });
      e.target.value = "";
      return;
    }
    setNotice(null);
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  function validate(): string | null {
    if (name.trim().length < 2 || name.trim().length > 80)
      return "Item name must be 2–80 characters.";
    if (!category) return "Please choose a category.";
    if (description.trim().length < 10 || description.trim().length > 500)
      return "Description must be 10–500 characters.";
    const p = Number(price);
    if (!price || Number.isNaN(p) || p <= 0 || p > 1_000_000)
      return "Enter a valid price greater than 0.";
    if (location.trim().length < 2) return "Please enter the area / city.";
    if (!file && !initial?.image) return "Please upload an item image.";
    return null;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const problem = validate();
    if (problem) return setNotice({ type: "error", text: problem });

    setSubmitting(true);
    setNotice(null);
    try {
      const image = file ? await uploadImage(file) : initial!.image;
      await onSubmit({
        name: name.trim(),
        category,
        description: description.trim(),
        price: Number(price),
        location: location.trim(),
        image,
      });
      setNotice({ type: "ok", text: successMessage });
      if (resetOnSuccess) {
        setName("");
        setCategory("");
        setDescription("");
        setPrice("");
        setLocation("");
        setFile(null);
        setPreview(null);
        setFileKey((k) => k + 1);
      }
    } catch (err) {
      setNotice({ type: "error", text: (err as Error).message });
    } finally {
      setSubmitting(false);
    }
  }

  const shownImage = preview ?? initial?.image;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {notice && (
        <div
          role={notice.type === "error" ? "alert" : "status"}
          className={`rounded-md p-3 text-sm ${notice.type === "ok" ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-800"}`}
        >
          {notice.text}{" "}
          {notice.type === "error" && /free plan/i.test(notice.text) && (
            <Link
              href="/dashboard/vendor/subscription"
              className="font-medium underline"
            >
              Upgrade to Premium
            </Link>
          )}
        </div>
      )}

      <label className="block text-sm">
        <span className="font-medium">Item name</span>
        <input
          required
          maxLength={80}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={field}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="font-medium">Category</span>
          <select
            required
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={field}
          >
            <option value="">Select category</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="font-medium">Price (৳)</span>
          <input
            required
            type="number"
            min="1"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className={field}
          />
        </label>
      </div>

      <label className="block text-sm">
        <span className="font-medium">Description</span>
        <textarea
          required
          rows={3}
          maxLength={500}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className={field}
        />
      </label>

      <label className="block text-sm">
        <span className="font-medium">Location (area / city)</span>
        <input
          required
          maxLength={80}
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="e.g. Dhanmondi, Dhaka"
          className={field}
        />
      </label>

      <div className="text-sm">
        <span className="font-medium">
          Item image {initial ? "(upload a new one to replace)" : "(required)"}
        </span>
        <div className="mt-2 flex items-center gap-4">
          {shownImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={shownImage}
              alt="Item preview"
              className="h-20 w-20 rounded-md object-cover"
            />
          )}
          <input
            key={fileKey}
            type="file"
            accept="image/*"
            onChange={onFile}
            className="text-sm"
          />
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-1">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md border border-neutral-300 px-4 py-2 text-sm hover:bg-neutral-50"
          >
            Close
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-[#1E3A2B] px-5 py-2 text-sm font-medium text-white hover:bg-[#16301F] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A2B]"
        >
          {submitting ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
