"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pizza, Mail, Lock, Eye, EyeOff, Loader2 } from "lucide-react";
import { authClient } from "@/lib/authClient"; // আপনার auth-client পাথ অনুযায়ী ঠিক করে নিন

export default function SignInPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showSignUpPrompt, setShowSignUpPrompt] = useState(false);
  const [isEmailLoading, setIsEmailLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // ইমেইল ও পাসওয়ার্ড দিয়ে লগইন (নতুন ইউজার তৈরি করে না)
  const handleEmailSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setShowSignUpPrompt(false);
    setIsEmailLoading(true);

    try {
      const { error } = await authClient.signIn.email({
        email: email.trim(),
        password,
        callbackURL: "/dashboard",
      });

      if (error) {
        // ইউজার না থাকলে বা ক্রেডেনশিয়াল না মিললে সাইন-আপে যাওয়ার অপশন দেখান
        // সরাসরি পাঠাতে চাইলে নিচের লাইন আনকমেন্ট করতে পারেন:
        // router.push(`/sign-up?email=${encodeURIComponent(email.trim())}`);
        // return;

        setErrorMsg(
          error.message ||
            "অ্যাকাউন্ট পাওয়া যায়নি অথবা ইমেইল ও পাসওয়ার্ড সঠিক নয়।",
        );
        setShowSignUpPrompt(true);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setErrorMsg("লগইন করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setIsEmailLoading(false);
    }
  };

  // Google দিয়ে লগইন: ডাটাবেজে থাকলে আগের role থাকে, না থাকলে default "customer" হয়ে নতুন ইউজার তৈরি হয়
  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setShowSignUpPrompt(false);
    setIsGoogleLoading(true);

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
      });

      if (error) {
        setErrorMsg(error.message || "Google দিয়ে লগইন করা যায়নি।");
        setIsGoogleLoading(false);
      }
    } catch {
      setErrorMsg("Google লগইনে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
      setIsGoogleLoading(false);
    }
  };

  const isAnyLoading = isEmailLoading || isGoogleLoading;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-md border border-gray-100 p-6 sm:p-8">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-red-600 font-bold text-3xl tracking-tight mb-2"
          >
            <Pizza className="w-9 h-9" />
            <span>PizzaHub</span>
          </Link>
          <h1 className="text-xl font-semibold text-gray-800">
            আপনার অ্যাকাউন্টে সাইন ইন করুন
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            অর্ডার করতে বা আপনার ড্যাশবোর্ডে যেতে তথ্য দিন
          </p>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm space-y-1.5"
          >
            <p>{errorMsg}</p>
            {showSignUpPrompt && (
              <p className="text-xs text-red-800">
                অ্যাকাউন্ট না থাকলে{" "}
                <Link
                  href={`/sign-up?email=${encodeURIComponent(email.trim())}`}
                  className="underline font-semibold"
                >
                  এখানে ক্লিক করে Sign Up করুন
                </Link>
                ।
              </p>
            )}
          </div>
        )}

        {/* Email & Password Form */}
        <form onSubmit={handleEmailSignIn} className="space-y-4">
          {/* Email Field */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              ইমেইল অ্যাড্রেস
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
                className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition"
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700"
              >
                পাসওয়ার্ড
              </label>
              <Link
                href="/forgot-password"
                className="text-xs text-red-600 hover:underline font-medium"
              >
                পাসওয়ার্ড ভুলে গেছেন?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"
                }
                className="text-gray-400 hover:text-gray-600 absolute right-3 top-1/2 -translate-y-1/2 focus:outline-none"
              >
                {showPassword ? (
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
            disabled={isAnyLoading}
            className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-medium py-2.5 rounded-lg text-sm transition flex items-center justify-center gap-2 shadow-sm cursor-pointer"
          >
            {isEmailLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>সাইন ইন হচ্ছে...</span>
              </>
            ) : (
              <span>Sign In</span>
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

        {/* Google Sign In Button */}
        <button
          type="button"
          disabled={isAnyLoading}
          onClick={handleGoogleSignIn}
          className="w-full border border-gray-300 hover:bg-gray-50 disabled:opacity-60 text-gray-700 font-medium py-2.5 rounded-lg text-sm transition flex items-center justify-center gap-2.5 cursor-pointer"
        >
          {isGoogleLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-gray-600" />
              <span>Google-এ যাওয়া হচ্ছে...</span>
            </>
          ) : (
            <>
              {/* Google SVG Icon */}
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

        {/* Sign Up Link */}
        <p className="text-center text-sm text-gray-600 mt-6">
          অ্যাকাউন্ট নেই?{" "}
          <Link
            href="/sign-up"
            className="text-red-600 hover:underline font-semibold"
          >
            Sign Up করুন
          </Link>
        </p>
      </div>
    </div>
  );
}
