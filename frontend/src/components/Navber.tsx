"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Pizza,
  Menu,
  X,
  ChevronDown,
  LayoutDashboard,
  Settings,
  LogOut,
  User,
} from "lucide-react";
import { authClient } from "@/lib/authClient"; // Update to your Better Auth client path
import Image from "next/image";

export type UserRole = "customer" | "vendor" | "admin";

export interface NavbarUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: string | null;
}

interface NavLinkItem {
  name: string;
  path: string;
}

function getRoleLinks(role?: string | null): NavLinkItem[] {
  switch (role) {
    case "customer":
      return [{ name: "My Orders", path: "/dashboard/my-orders" }];
    case "vendor":
      return [
        { name: "Manage Menu", path: "/dashboard/manage-menu" },
        { name: "Incoming Orders", path: "/dashboard/orders" },
      ];
    case "admin":
      return [
        { name: "Manage Users", path: "/dashboard/admin/users" },
        { name: "Review Menus", path: "/dashboard/admin/menu-items" },
      ];
    default:
      return [];
  }
}

export default function Navbar() {
  const { data: session, isPending } = authClient.useSession();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const router = useRouter();

  const user = (session?.user as NavbarUser | undefined) ?? null;
  const roleLinks = user ? getRoleLinks(user.role) : [];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    setIsDropdownOpen(false);
    setIsMobileMenuOpen(false);

    try {
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            router.push("/login");
            router.refresh();
          },
        },
      });
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo & Brand Name */}
          <Link
            href="/"
            className="flex items-center gap-2 text-red-600 font-bold text-2xl tracking-tight"
          >
            <Pizza className="w-8 h-8" />
            <span>PizzaHub</span>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-6">
            <Link
              href="/"
              className="text-gray-700 hover:text-red-600 font-medium transition"
            >
              Home
            </Link>
            <Link
              href="/menu"
              className="text-gray-700 hover:text-red-600 font-medium transition"
            >
              Browse Menu
            </Link>

            {user &&
              roleLinks.map((link) => (
                <Link
                  key={link.path}
                  href={link.path}
                  className="text-gray-700 hover:text-red-600 font-medium transition"
                >
                  {link.name}
                </Link>
              ))}
          </div>

          {/* Right Side: Auth State */}
          <div className="hidden md:flex items-center space-x-4">
            {isPending ? (
              <div className="h-9 w-28 rounded-full bg-gray-100 animate-pulse" />
            ) : !user ? (
              <>
                <Link
                  href="/login"
                  className="text-gray-700 hover:text-red-600 font-medium px-3 py-2 transition"
                >
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  className="bg-red-600 hover:bg-red-700 text-white font-medium px-4 py-2 rounded-lg transition shadow-sm"
                >
                  Sign Up
                </Link>
              </>
            ) : (
              /* Profile Dropdown */
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setIsDropdownOpen((prev) => !prev)}
                  aria-expanded={isDropdownOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2 focus:outline-none p-1 rounded-full hover:bg-gray-100 transition"
                >
                  {user.image ? (
                    <Image
                      width={44}
                      height={44}
                      src={user.image}
                      alt={user.name || "User"}
                      className="w-9 h-9 rounded-full object-cover border border-gray-300"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold">
                      <User className="w-5 h-5" />
                    </div>
                  )}
                  <span className="text-gray-800 font-medium text-sm">
                    {user.name}
                  </span>
                  <ChevronDown className="w-4 h-4 text-gray-500" />
                </button>

                {isDropdownOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50"
                  >
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-sm font-semibold text-gray-800 truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-gray-500 capitalize">
                        {user.role ?? "user"}
                      </p>
                    </div>

                    <Link
                      href="/dashboard"
                      role="menuitem"
                      onClick={() => setIsDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-red-600 transition"
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      Dashboard
                    </Link>

                    <Link
                      href="/profile-settings"
                      role="menuitem"
                      onClick={() => setIsDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-red-600 transition"
                    >
                      <Settings className="w-4 h-4" />
                      Profile Settings
                    </Link>

                    <button
                      type="button"
                      role="menuitem"
                      disabled={isSigningOut}
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50 transition text-left mt-1 border-t border-gray-100"
                    >
                      <LogOut className="w-4 h-4" />
                      {isSigningOut ? "Logging out..." : "Logout"}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="md:hidden flex items-center">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={isMobileMenuOpen}
              className="text-gray-700 hover:text-red-600 focus:outline-none"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 pt-2 pb-4 space-y-2 shadow-md">
          <Link
            href="/"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block py-2 text-gray-700 hover:text-red-600 font-medium"
          >
            Home
          </Link>
          <Link
            href="/menu"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block py-2 text-gray-700 hover:text-red-600 font-medium"
          >
            Browse Menu
          </Link>

          {user ? (
            <>
              {roleLinks.map((link) => (
                <Link
                  key={link.path}
                  href={link.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block py-2 text-gray-700 hover:text-red-600 font-medium"
                >
                  {link.name}
                </Link>
              ))}
              <hr className="my-2 border-gray-200" />
              <div className="flex items-center gap-3 py-2">
                {user.image ? (
                  <Image
                    width={44}
                    height={44}
                    src={user.image}
                    alt={user.name || "User"}
                    className="w-8 h-8 rounded-full object-cover border border-gray-300"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold">
                    <User className="w-4 h-4" />
                  </div>
                )}
                <div>
                  <p className="text-sm font-semibold text-gray-800">
                    {user.name}
                  </p>
                  <p className="text-xs text-gray-500 capitalize">
                    {user.role ?? "user"}
                  </p>
                </div>
              </div>
              <Link
                href="/dashboard"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block py-2 text-gray-700 hover:text-red-600 font-medium"
              >
                Dashboard
              </Link>
              <Link
                href="/profile-settings"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block py-2 text-gray-700 hover:text-red-600 font-medium"
              >
                Profile Settings
              </Link>
              <button
                type="button"
                disabled={isSigningOut}
                onClick={handleLogout}
                className="w-full text-left py-2 text-red-600 font-medium disabled:opacity-50"
              >
                {isSigningOut ? "Logging out..." : "Logout"}
              </button>
            </>
          ) : (
            <div className="pt-2 flex flex-col gap-2">
              <Link
                href="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block text-center py-2 border border-gray-300 rounded-lg text-gray-700 font-medium"
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block text-center py-2 bg-red-600 text-white rounded-lg font-medium"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
