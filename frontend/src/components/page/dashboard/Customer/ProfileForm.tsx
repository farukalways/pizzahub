"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import {
  getProfile,
  updateProfile,
  uploadImage,
  type Profile,
} from "@/services/customer";
import { authClient } from "@/lib/authClient";

const input =
  "mt-1 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1E3A2B]";

export default function ProfileForm() {
  const { refetch } = authClient.useSession();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    getProfile()
      .then((p) => active && setProfile(p))
      .catch(
        (e: Error) => active && setNotice({ type: "error", text: e.message }),
      );
    return () => {
      active = false;
    };
  }, []);

  const set =
    (k: keyof Profile) =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setProfile((p) => (p ? { ...p, [k]: e.target.value } : p));

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      setNotice({
        type: "error",
        text: "Please choose an image smaller than 5 MB.",
      });
      return;
    }
    setNotice(null);
    try {
      const url = await uploadImage(file);
      setProfile((p) => (p ? { ...p, image: url } : p));
    } catch (err) {
      setNotice({ type: "error", text: (err as Error).message });
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setNotice(null);
    try {
      // role / subscription are NOT sent — and the server ignores them anyway
      await updateProfile({
        name: profile.name,
        image: profile.image,
        phone: profile.phone,
        address: profile.address,
      });
      await refetch(); // refresh name/photo in the sidebar
      setNotice({ type: "ok", text: "Profile updated successfully." });
    } catch (err) {
      setNotice({ type: "error", text: (err as Error).message });
    } finally {
      setSaving(false);
    }
  }

  if (!profile) {
    return notice ? (
      <p role="alert" className="rounded-md bg-red-50 p-4 text-sm text-red-800">
        {notice.text}
      </p>
    ) : (
      <p className="text-sm text-neutral-600">Loading your profile…</p>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="max-w-xl space-y-5 rounded-lg border border-neutral-200 bg-white p-5"
    >
      <h2 className="text-xl font-semibold">Profile</h2>

      {notice && (
        <p
          role={notice.type === "error" ? "alert" : "status"}
          className={`rounded-md p-3 text-sm ${notice.type === "ok" ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-800"}`}
        >
          {notice.text}
        </p>
      )}

      <div className="flex items-center gap-4">
        {profile.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={profile.image}
            alt="Your profile"
            className="h-16 w-16 rounded-full object-cover"
          />
        ) : (
          <div className="grid h-16 w-16 place-items-center rounded-full bg-[#1E3A2B] text-xl font-semibold text-white">
            {profile.name.charAt(0).toUpperCase() || "?"}
          </div>
        )}
        <label className="text-sm">
          <span className="font-medium">Profile image (optional)</span>
          <input
            type="file"
            accept="image/*"
            onChange={onFile}
            className="mt-1 block text-sm"
          />
        </label>
      </div>

      <label className="block text-sm">
        <span className="font-medium">Name</span>
        <input
          required
          minLength={2}
          maxLength={60}
          value={profile.name}
          onChange={set("name")}
          className={input}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="font-medium">Email</span>
          <input
            value={profile.email}
            readOnly
            className={`${input} bg-neutral-100 text-neutral-600`}
          />
        </label>
        <label className="block text-sm">
          <span className="font-medium">Role</span>
          <input
            value={profile.role}
            readOnly
            className={`${input} bg-neutral-100 capitalize text-neutral-600`}
          />
        </label>
      </div>

      <label className="block text-sm">
        <span className="font-medium">Phone</span>
        <input
          type="tel"
          maxLength={20}
          value={profile.phone}
          onChange={set("phone")}
          className={input}
        />
      </label>

      <label className="block text-sm">
        <span className="font-medium">Address</span>
        <textarea
          rows={3}
          maxLength={200}
          value={profile.address}
          onChange={set("address")}
          className={input}
        />
      </label>

      <button
        type="submit"
        disabled={saving}
        className="rounded-md bg-[#1E3A2B] px-5 py-2 text-sm font-medium text-white hover:bg-[#16301F] disabled:opacity-60  focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A2B]"
      >
        {saving ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}
