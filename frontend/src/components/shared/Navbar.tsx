"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FaPizzaSlice,
  FaBars,
  FaTimes,
  FaChevronDown,
  FaSignOutAlt,
  FaShoppingBag,
  FaUtensils,
  FaShieldAlt,
} from "react-icons/fa";
import { MdDashboard, MdSettings } from "react-icons/md";
import { useSession, signOut } from "@/lib/auth-client";
import Image from "next/image";

type UserRole = "customer" | "vendor" | "admin";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: sessionData, isPending, refetch } = useSession();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const user = sessionData?.user;
  const role = (user?.role as UserRole | undefined) || "customer";
  const [prevPathname, setPrevPathname] = useState(pathname);

  // pathname পরিবর্তন হলে render চলাকালীনই মেনু ও ড্রপডাউন বন্ধ হবে
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    if (mobileMenuOpen) setMobileMenuOpen(false);
    if (dropdownOpen) setDropdownOpen(false);
  }

  // ড্রপডাউনের বাইরে ক্লিক করলে বন্ধ হওয়ার জন্য
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // রুট পরিবর্তন হলে মোবাইল মেনু ও ড্রপডাউন বন্ধ করা

  // রোল অনুযায়ী ড্যাশবোর্ড ও প্রোফাইল লিংক নির্ধারণ
  const getRolePaths = (userRole: UserRole) => {
    switch (userRole) {
      case "admin":
        return {
          dashboard: "/admin/dashboard",
          profile: "/admin/profile",
        };
      case "vendor":
        return {
          dashboard: "/vendor/dashboard",
          profile: "/vendor/profile",
        };
      default:
        return {
          dashboard: "/customer/dashboard/overview",
          profile: "/customer/dashboard/profile",
        };
    }
  };

  const rolePaths = getRolePaths(role);

  // রোল অনুযায়ী নেভিগেশন লিংকসমূহ
  const getNavLinks = () => {
    const baseLinks = [
      { label: "Home", href: "/" },
      { label: "Browse Menu", href: "/browse-menu" },
    ];

    if (!user) return baseLinks;

    if (role === "customer") {
      return [...baseLinks, { label: "My Orders", href: "/customer/orders" }];
    }
    if (role === "vendor") {
      return [
        ...baseLinks,
        { label: "Vendor Dashboard", href: "/vendor/dashboard" },
        { label: "Manage Menu", href: "/vendor/menu" },
      ];
    }
    if (role === "admin") {
      return [...baseLinks, { label: "Admin Panel", href: "/admin/dashboard" }];
    }

    return baseLinks;
  };

  const navLinks = getNavLinks();

  // লগআউট হ্যান্ডলার (তাৎক্ষণিক স্টেট আপডেটসহ)
  const handleLogout = async () => {
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    await signOut();
    await refetch();
    router.push("/login");
    router.refresh();
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  // ইউজারের প্রোফাইল ছবি বা নামের প্রথম অক্ষর
  const avatarUrl =
    (user as { photoURL?: string; image?: string })?.photoURL || user?.image;
  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : "U";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E2E8F0] bg-[#FFFFFF]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E63946] text-[#FFFFFF] shadow-sm">
            <FaPizzaSlice className="h-5 w-5" />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-[#18181B]">
            Pizza<span className="text-[#E63946]">Hub</span>
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden items-center gap-7 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-semibold transition-colors ${
                isActive(link.href)
                  ? "text-[#E63946]"
                  : "text-[#475569] hover:text-[#18181B]"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Right Side: Auth Buttons OR Profile Dropdown */}
        <div className="hidden items-center gap-3 md:flex">
          {isPending ? (
            <div className="h-9 w-28 animate-pulse rounded-xl bg-[#F1F5F9]" />
          ) : !user ? (
            <>
              <Link
                href="/login"
                className="rounded-xl border border-[#E63946] bg-[#FFFFFF] px-4 py-2 text-sm font-semibold text-[#E63946] transition hover:bg-[#FFF1F2]"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-[#E63946] px-4 py-2 text-sm font-semibold text-[#FFFFFF] transition hover:bg-[#D62839]"
              >
                Sign Up
              </Link>
            </>
          ) : (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="flex items-center gap-2.5 rounded-full border border-[#E2E8F0] bg-[#FAFAFA] py-1.5 pl-2 pr-3 text-left transition hover:border-[#E63946]"
              >
                {avatarUrl ? (
                  <Image
                    width={80}
                    height={80}
                    src={avatarUrl}
                    alt={user.name || "User"}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E63946] text-xs font-bold text-[#FFFFFF]">
                    {userInitial}
                  </div>
                )}

                <div className="max-w-30">
                  <p className="truncate text-sm font-semibold text-[#18181B]">
                    {user.name}
                  </p>
                </div>

                <FaChevronDown
                  className={`h-3.5 w-3.5 text-[#64748B] transition-transform ${
                    dropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Dropdown Menu */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-60 origin-top-right rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-2 shadow-lg">
                  {/* User Info Header */}
                  <div className="border-b border-[#E2E8F0] px-3 py-2.5">
                    <p className="truncate text-sm font-bold text-[#18181B]">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-[#64748B]">
                      {user.email}
                    </p>
                    <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[#B45309]">
                      {role === "admin" && <FaShieldAlt className="h-3 w-3" />}
                      {role === "vendor" && <FaUtensils className="h-3 w-3" />}
                      {role === "customer" && (
                        <FaShoppingBag className="h-3 w-3" />
                      )}
                      {role}
                    </span>
                  </div>

                  {/* Menu Items */}
                  <div className="py-1.5">
                    <Link
                      href={rolePaths.dashboard}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#334155] transition hover:bg-[#FAFAFA] hover:text-[#E63946]"
                    >
                      <MdDashboard className="h-4 w-4" />
                      Dashboard
                    </Link>

                    <Link
                      href={rolePaths.profile}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#334155] transition hover:bg-[#FAFAFA] hover:text-[#E63946]"
                    >
                      <MdSettings className="h-4 w-4" />
                      Profile Settings
                    </Link>
                  </div>

                  {/* Logout */}
                  <div className="border-t border-[#E2E8F0] pt-1.5">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-[#DC2626] transition hover:bg-[#FEE2E2]/60"
                    >
                      <FaSignOutAlt className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-xl border border-[#E2E8F0] p-2 text-[#18181B] md:hidden"
          aria-label="Toggle Menu"
        >
          {mobileMenuOpen ? (
            <FaTimes className="h-5 w-5" />
          ) : (
            <FaBars className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#E2E8F0] bg-[#FFFFFF] px-4 pb-5 pt-3 md:hidden">
          <nav className="flex flex-col space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-xl px-3 py-2.5 text-sm font-semibold ${
                  isActive(link.href)
                    ? "bg-[#FFF1F2] text-[#E63946]"
                    : "text-[#475569] hover:bg-[#FAFAFA]"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 border-t border-[#E2E8F0] pt-4">
            {!user ? (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/login"
                  className="rounded-xl border border-[#E63946] bg-[#FFFFFF] py-2.5 text-center text-sm font-semibold text-[#E63946]"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="rounded-xl bg-[#E63946] py-2.5 text-center text-sm font-semibold text-[#FFFFFF]"
                >
                  Sign Up
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center gap-3 rounded-xl bg-[#FAFAFA] p-3">
                  {avatarUrl ? (
                    <Image
                      width={80}
                      height={80}
                      src={avatarUrl}
                      alt={user.name || "User"}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E63946] text-sm font-bold text-[#FFFFFF]">
                      {userInitial}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-[#18181B]">
                      {user.name}
                    </p>
                    <p className="truncate text-xs capitalize text-[#64748B]">
                      {role} Account
                    </p>
                  </div>
                </div>

                <Link
                  href={rolePaths.dashboard}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-[#334155] hover:bg-[#FAFAFA]"
                >
                  <MdDashboard className="h-4 w-4" />
                  Dashboard
                </Link>

                <Link
                  href={rolePaths.profile}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-[#334155] hover:bg-[#FAFAFA]"
                >
                  <MdSettings className="h-4 w-4" />
                  Profile Settings
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#DC2626] hover:bg-[#FEE2E2]/60"
                >
                  <FaSignOutAlt className="h-4 w-4" />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
