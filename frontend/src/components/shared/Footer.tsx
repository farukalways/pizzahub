import React from "react";
import Link from "next/link";
import {
  FaPizzaSlice,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaFacebookF,
  FaInstagram,
  FaTwitter,
  FaYoutube,
} from "react-icons/fa";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[#E2E8F0] bg-[#FFFFFF] text-[#475569]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* 1. Brand Logo & Short Description */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E63946] text-[#FFFFFF]">
                <FaPizzaSlice className="h-5 w-5" />
              </div>
              <span className="text-xl font-extrabold tracking-tight text-[#18181B]">
                Pizza<span className="text-[#E63946]">Hub</span>
              </span>
            </Link>

            <p className="text-sm leading-relaxed text-[#64748B]">
              Craving authentic wood-fired pizzas? PizzaHub connects you with
              verified local kitchens for hot, fresh, and fast doorstep
              delivery.
            </p>

            {/* Social Media Links */}
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#FAFAFA] text-[#475569] transition hover:border-[#E63946] hover:bg-[#FFF1F2] hover:text-[#E63946]"
              >
                <FaFacebookF className="h-4 w-4" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#FAFAFA] text-[#475569] transition hover:border-[#E63946] hover:bg-[#FFF1F2] hover:text-[#E63946]"
              >
                <FaInstagram className="h-4 w-4" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Twitter"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#FAFAFA] text-[#475569] transition hover:border-[#E63946] hover:bg-[#FFF1F2] hover:text-[#E63946]"
              >
                <FaTwitter className="h-4 w-4" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#FAFAFA] text-[#475569] transition hover:border-[#E63946] hover:bg-[#FFF1F2] hover:text-[#E63946]"
              >
                <FaYoutube className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* 2. Quick Navigation Links */}
          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-[#18181B]">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="transition hover:text-[#E63946]">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/menu" className="transition hover:text-[#E63946]">
                  Browse Menu
                </Link>
              </li>
              <li>
                <Link
                  href="/menu?category=pizza"
                  className="transition hover:text-[#E63946]"
                >
                  Signature Pizzas
                </Link>
              </li>
              <li>
                <Link
                  href="/register?role=vendor"
                  className="transition hover:text-[#E63946]"
                >
                  Partner as a Vendor
                </Link>
              </li>
            </ul>
          </div>

          {/* 3. Customer & Legal Links */}
          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-[#18181B]">
              Support & Legal
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/customer/orders"
                  className="transition hover:text-[#E63946]"
                >
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/login" className="transition hover:text-[#E63946]">
                  Sign In
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  className="transition hover:text-[#E63946]"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="transition hover:text-[#E63946]">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* 4. Contact Information */}
          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-[#18181B]">
              Contact Us
            </h3>
            <ul className="space-y-3 text-sm text-[#64748B]">
              <li className="flex items-start gap-2.5">
                <FaMapMarkerAlt className="mt-1 h-4 w-4 shrink-0 text-[#E63946]" />
                <span>House 24, Road 9, Dhanmondi, Dhaka 1205, Bangladesh</span>
              </li>
              <li className="flex items-center gap-2.5">
                <FaPhoneAlt className="h-4 w-4 shrink-0 text-[#E63946]" />
                <a
                  href="tel:+8801712345678"
                  className="transition hover:text-[#E63946]"
                >
                  +880 1712-345678
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <FaEnvelope className="h-4 w-4 shrink-0 text-[#E63946]" />
                <a
                  href="mailto:support@pizzahub.com"
                  className="transition hover:text-[#E63946]"
                >
                  support@pizzahub.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[#E2E8F0] pt-6 text-xs text-[#64748B] sm:flex-row">
          <p>© {currentYear} PizzaHub. All rights reserved.</p>
          <p>Freshly baked & delivered with care.</p>
        </div>
      </div>
    </footer>
  );
}
