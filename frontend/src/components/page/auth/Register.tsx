"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FaPizzaSlice,
  FaUser,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaGoogle,
  FaGithub,
} from "react-icons/fa";
import { authClient, signIn, signUp } from "@/lib/auth-client";

type RegisterRole = "customer" | "vendor";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<RegisterRole>("customer");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<
    "google" | "github" | null
  >(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isBusy = loading || socialLoading !== null;

  const handleEmailRegister = async (
    e: React.SyntheticEvent<HTMLFormElement>,
  ) => {
    e.preventDefault();
    setErrorMsg(null);

    if (password.length < 8) {
      setErrorMsg("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      } as Parameters<typeof signUp.email>[0] & { role: RegisterRole });

      if (error) {
        setErrorMsg(error.message || "Could not create account.");
        setLoading(false);
        return;
      }

      await authClient.getSession();
      router.refresh();

      if (role === "vendor") {
        router.push("/vendor/dashboard");
      } else {
        router.push("/");
      }
    } catch {
      setErrorMsg("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  const handleSocialRegister = async (provider: "google" | "github") => {
    setErrorMsg(null);
    setSocialLoading(provider);

    try {
      await signIn.social({
        provider,
        callbackURL: window.location.origin,
      });
    } catch {
      setErrorMsg(`Failed to sign up with ${provider}.`);
      setSocialLoading(null);
    }
  };

  return (
    <div className="flex min-h-[calc(100svh-4rem)] w-full items-center justify-center bg-[#FAFAFA] px-4 py-12">
      <div className="w-full max-w-125 rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] px-6 py-6 shadow-sm sm:px-10 sm:py-8">
        {/* Header */}
        <div className="mb-6 text-center">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E63946] text-white">
              <FaPizzaSlice className="text-lg" />
            </div>
            <span className="text-2xl font-extrabold tracking-tight text-[#18181B]">
              Pizza<span className="text-[#F77F00]">Hub</span>
            </span>
          </Link>

          <h1 className="mt-4 text-2xl font-extrabold text-[#18181B]">
            Create an Account
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Join PizzaHub to order pizzas or open a kitchen
          </p>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleEmailRegister} className="space-y-4">
          {/* Role Selector */}
          <div className="space-y-1.5">
            <span className="block text-xs font-bold uppercase tracking-wider text-[#334155]">
              Account Type
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setRole("customer")}
                className={`h-11 rounded-xl border text-sm font-semibold transition ${
                  role === "customer"
                    ? "border-[#E63946] bg-[#FFF1F2] text-[#E63946]"
                    : "border-[#E2E8F0] bg-[#FAFAFA] text-[#475569] hover:border-gray-300"
                }`}
              >
                Customer
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setRole("vendor")}
                className={`h-11 rounded-xl border text-sm font-semibold transition ${
                  role === "vendor"
                    ? "border-[#E63946] bg-[#FFF1F2] text-[#E63946]"
                    : "border-[#E2E8F0] bg-[#FAFAFA] text-[#475569] hover:border-gray-300"
                }`}
              >
                Vendor / Kitchen
              </button>
            </div>
          </div>

          {/* Full Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="name"
              className="block text-xs font-bold uppercase tracking-wider text-[#334155]"
            >
              Full Name
            </label>
            <div className="relative">
              <FaUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#94A3B8]" />
              <input
                id="name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="h-12 w-full rounded-xl border border-[#E2E8F0] bg-[#FAFAFA] pl-10 pr-4 text-sm text-[#18181B] outline-none transition focus:border-[#E63946] focus:bg-white"
              />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label
              htmlFor="email"
              className="block text-xs font-bold uppercase tracking-wider text-[#334155]"
            >
              Email Address
            </label>
            <div className="relative">
              <FaEnvelope className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#94A3B8]" />
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-12 w-full rounded-xl border border-[#E2E8F0] bg-[#FAFAFA] pl-10 pr-4 text-sm text-[#18181B] outline-none transition focus:border-[#E63946] focus:bg-white"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label
              htmlFor="password"
              className="block text-xs font-bold uppercase tracking-wider text-[#334155]"
            >
              Password
            </label>
            <div className="relative">
              <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#94A3B8]" />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="h-12 w-full rounded-xl border border-[#E2E8F0] bg-[#FAFAFA] pl-10 pr-11 text-sm text-[#18181B] outline-none transition focus:border-[#E63946] focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#18181B]"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="space-y-1.5">
            <label
              htmlFor="confirmPassword"
              className="block text-xs font-bold uppercase tracking-wider text-[#334155]"
            >
              Confirm Password
            </label>
            <div className="relative">
              <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#94A3B8]" />
              <input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="h-12 w-full rounded-xl border border-[#E2E8F0] bg-[#FAFAFA] pl-10 pr-11 text-sm text-[#18181B] outline-none transition focus:border-[#E63946] focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#18181B]"
              >
                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isBusy}
            className="mt-2 flex h-12 w-full items-center justify-center rounded-xl bg-[#E63946] px-4 text-sm font-bold text-white transition hover:bg-[#D62839] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        {/* Divider */}
        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#E2E8F0]" />
          <span className="text-xs font-medium text-[#64748B]">OR</span>
          <div className="h-px flex-1 bg-[#E2E8F0]" />
        </div>

        {/* Social Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={isBusy}
            onClick={() => handleSocialRegister("google")}
            className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white text-sm font-semibold text-[#18181B] transition hover:border-[#E63946] hover:bg-[#FFF1F2]/50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FaGoogle className="text-[#E63946]" />
            {socialLoading === "google" ? "Connecting..." : "Google"}
          </button>

          <button
            type="button"
            disabled={isBusy}
            onClick={() => handleSocialRegister("github")}
            className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white text-sm font-semibold text-[#18181B] transition hover:border-[#E63946] hover:bg-[#FFF1F2]/50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FaGithub className="text-[#18181B]" />
            {socialLoading === "github" ? "Connecting..." : "GitHub"}
          </button>
        </div>

        {/* Login Link */}
        <p className="mt-6 text-center text-sm text-[#64748B]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#E63946] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
