"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Pizza,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Upload,
  Loader2,
  CheckCircle2,
  Briefcase,
} from "lucide-react";
import { authClient } from "@/lib/authClient"; // আপনার auth-client পাথ অনুযায়ী ঠিক করুন
import Image from "next/image";

const MAX_IMAGE_SIZE_BYTES = 100 * 1024; // 100KB
type UserRole = "customer" | "vendor";

export default function SignUpPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("customer"); // ইমেইল সাইন-আপের জন্য ডিফল্ট Customer
  const [password, setPassword] = useState("");
  const [rePassword, setRePassword] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFileName, setImageFileName] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showRePassword, setShowRePassword] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // ImgBB-তে ছবি আপলোড (সর্বোচ্চ 100KB)
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMsg("অনুগ্রহ করে একটি বৈধ ইমেজ ফাইল সিলেক্ট করুন।");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      const fileSizeKb = (file.size / 1024).toFixed(1);
      setErrorMsg(
        `ছবির সাইজ 100KB-এর বেশি হতে পারবে না। আপনার ছবির সাইজ: ${fileSizeKb}KB।`,
      );
      setImageUrl("");
      setImageFileName("");
      e.target.value = "";
      return;
    }

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!apiKey) {
      setErrorMsg("ImgBB API Key সেট করা নেই।");
      return;
    }

    setIsUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok || !data.success || !data.data?.display_url) {
        setErrorMsg("ছবি আপলোড করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।");
        setImageUrl("");
        setImageFileName("");
        return;
      }

      setImageUrl(data.data.display_url);
      setImageFileName(file.name);
    } catch {
      setErrorMsg("ছবি আপলোড করার সময় নেটওয়ার্ক সমস্যা হয়েছে।");
      setImageUrl("");
      setImageFileName("");
    } finally {
      setIsUploadingImage(false);
    }
  };

  // ইমেইল ও পাসওয়ার্ড দিয়ে নতুন ইউজার তৈরি (Customer বা Vendor সিলেক্ট করা যাবে)
  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim() || !email.trim() || !password || !rePassword) {
      setErrorMsg("সবগুলো ঘর পূরণ করা বাধ্যতামূলক।");
      return;
    }

    if (!imageUrl) {
      setErrorMsg("অনুগ্রহ করে একটি প্রোফাইল ছবি (সর্বোচ্চ 100KB) আপলোড করুন।");
      return;
    }

    if (password.length < 8) {
      setErrorMsg("পাসওয়ার্ড অন্তত ৮ অক্ষরের হতে হবে।");
      return;
    }

    if (password !== rePassword) {
      setErrorMsg("পাসওয়ার্ড এবং রিপাসওয়ার্ড এক হতে হবে।");
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        image: imageUrl,
        role,
        callbackURL: "/dashboard",
      });

      if (error) {
        setErrorMsg(error.message || "রেজিস্ট্রেশন সম্পন্ন করা যায়নি।");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setErrorMsg(
        "রেজিস্ট্রেশনের সময় সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Google দিয়ে সাইন আপ / সাইন ইন: ইউজার থাকলে বিদ্যমান role থাকে, না থাকলে "customer" হয়ে তৈরি হয়
  const handleGoogleAuth = async () => {
    setErrorMsg(null);
    setIsGoogleLoading(true);
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
      });

      if (error) {
        setErrorMsg(error.message || "Google দিয়ে কন্টিনিউ করা যায়নি।");
        setIsGoogleLoading(false);
      }
    } catch {
      setErrorMsg("Google অথেনটিকেশনে সমস্যা হয়েছে।");
      setIsGoogleLoading(false);
    }
  };

  const isBusy = isSubmitting || isUploadingImage || isGoogleLoading;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-md border border-gray-100 p-6 sm:p-8">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-red-600 font-bold text-3xl tracking-tight mb-2"
          >
            <Pizza className="w-9 h-9" />
            <span>PizzaHub</span>
          </Link>
          <h1 className="text-xl font-semibold text-gray-800">
            নতুন অ্যাকাউন্ট তৈরি করুন
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            সব তথ্য ও প্রোফাইল ছবি (সর্বোচ্চ 100KB) দিয়ে রেজিস্টার করুন
          </p>
        </div>

        {/* Error Message */}
        {errorMsg && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSignUp} className="space-y-4">
          {/* Name */}
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              নাম <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="আপনার পুরো নাম"
                className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              ইমেইল <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
              />
            </div>
          </div>

          {/* Account Type (Email Sign Up): Customer / Vendor */}
          <div>
            <label
              htmlFor="role"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              অ্যাকাউন্টের ধরন (ইমেইল সাইন-আপ){" "}
              <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <Briefcase className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full pl-10 pr-8 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 cursor-pointer"
              >
                <option value="customer">Customer</option>
                <option value="vendor">Vendor</option>
              </select>
            </div>
          </div>

          {/* Image Upload Button (Required, Max 100KB) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              প্রোফাইল ইমেজ (সর্বোচ্চ 100KB){" "}
              <span className="text-red-600">*</span>
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              required
              onChange={handleImageChange}
              className="sr-only"
            />

            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 border border-dashed border-red-400 bg-red-50/40 hover:bg-red-50 text-red-700 font-medium py-2.5 px-4 rounded-lg text-sm transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {isUploadingImage ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>আপলোড হচ্ছে...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    <span>
                      {imageUrl ? "ইমেজ পরিবর্তন করুন" : "ইমেজ আপলোড করুন"}
                    </span>
                  </>
                )}
              </button>

              {imageUrl && (
                <Image
                  width={44}
                  height={44}
                  src={imageUrl}
                  alt="Preview"
                  className="w-11 h-11 rounded-full object-cover border border-gray-300 shrink-0"
                />
              )}
            </div>

            {imageUrl && (
              <p className="mt-1.5 text-xs text-green-700 flex items-center gap-1 truncate">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>আপলোড সম্পন্ন: {imageFileName}</span>
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              পাসওয়ার্ড <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="অন্তত ৮ অক্ষরের পাসওয়ার্ড"
                className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"
                }
                className="text-gray-400 hover:text-gray-600 absolute right-3 top-1/2 -translate-y-1/2"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Re-password */}
          <div>
            <label
              htmlFor="rePassword"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              রিপাসওয়ার্ড <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="rePassword"
                type={showRePassword ? "text" : "password"}
                required
                minLength={8}
                autoComplete="new-password"
                value={rePassword}
                onChange={(e) => setRePassword(e.target.value)}
                placeholder="পাসওয়ার্ডটি আবার লিখুন"
                className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
              />
              <button
                type="button"
                onClick={() => setShowRePassword((prev) => !prev)}
                aria-label={
                  showRePassword ? "রিপাসওয়ার্ড লুকান" : "রিপাসওয়ার্ড দেখুন"
                }
                className="text-gray-400 hover:text-gray-600 absolute right-3 top-1/2 -translate-y-1/2"
              >
                {showRePassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isBusy}
            className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-medium py-2.5 rounded-lg text-sm transition flex items-center justify-center gap-2 shadow-sm cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>অ্যাকাউন্ট তৈরি হচ্ছে...</span>
              </>
            ) : (
              <span>Sign Up</span>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-2 text-gray-400">অথবা</span>
          </div>
        </div>

        {/* Google Sign Up / Sign In Button */}
        <button
          type="button"
          disabled={isBusy}
          onClick={handleGoogleAuth}
          className="w-full border border-gray-300 hover:bg-gray-50 disabled:opacity-60 text-gray-700 font-medium py-2.5 rounded-lg text-sm transition flex items-center justify-center gap-2.5 cursor-pointer"
        >
          {isGoogleLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-gray-600" />
              <span>Google-এ যাওয়া হচ্ছে...</span>
            </>
          ) : (
            <>
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.54-1.14 2.85-2.4 3.72v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.21z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                />
              </svg>
              <span>Continue with Google</span>
            </>
          )}
        </button>

        {/* Sign In Link */}
        <p className="text-center text-sm text-gray-600 mt-6">
          আগে থেকেই অ্যাকাউন্ট আছে?{" "}
          <Link
            href="/login"
            className="text-red-600 hover:underline font-semibold"
          >
            Sign In করুন
          </Link>
        </p>
      </div>
    </div>
  );
}
