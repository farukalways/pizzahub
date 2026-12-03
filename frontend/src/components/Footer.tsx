import React from "react";
import Link from "next/link";
import { cacheLife } from "next/cache";
import {
  Pizza,
  MapPin,
  Phone,
  Mail,
  Clock,
  ArrowRight,
  Share2,
  Camera,
  Play,
  Globe,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
}

const NAV_LINKS: NavItem[] = [
  { label: "আমাদের মেনু", href: "/menu" },
  { label: "স্পেশাল অফার", href: "/offers" },
  { label: "আমাদের সম্পর্কে", href: "/about" },
  { label: "ভেন্ডর আউটলেটসমূহ", href: "/vendors" },
  { label: "প্রাইভেসি পলিসি", href: "/privacy-policy" },
  { label: "শর্তাবলী (Terms & Conditions)", href: "/terms" },
];

const LEGAL_LINKS: NavItem[] = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Cookie Settings", href: "/cookies" },
];

const SOCIAL_LINKS = [
  { name: "Facebook", href: "https://facebook.com", icon: Globe },
  { name: "Instagram", href: "https://instagram.com", icon: Camera },
  { name: "Twitter / X", href: "https://x.com", icon: Share2 },
  { name: "YouTube", href: "https://youtube.com", icon: Play },
];

const SERVICE_HOURS = [
  {
    icon: Clock,
    title: "প্রতিদিন খোলা:",
    detail: "সকাল ১০:০০ টা - রাত ১১:০০ টা",
  },
  {
    icon: Pizza,
    title: "হোম ডেলিভারি:",
    detail: "সকাল ১০:৩০ টা - রাত ১০:৩০ টা",
  },
];

async function getCurrentYear(): Promise<number> {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

function SectionHeading({ title }: { title: string }) {
  return (
    <h3 className="text-white font-semibold text-base mb-4 relative pb-2 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-12 after:h-0.5 after:bg-red-500">
      {title}
    </h3>
  );
}

function BrandColumn() {
  return (
    <div className="space-y-4">
      <Link
        href="/"
        className="flex items-center gap-2 text-red-500 font-bold text-2xl tracking-tight"
      >
        <Pizza className="w-8 h-8 text-red-500" />
        <span className="text-white">PizzaHub</span>
      </Link>
      <p className="text-sm text-gray-400 leading-relaxed">
        সদ্য তৈরি গরম গরম ও সুস্বাদু পিজা আপনার দোরগোড়ায় দ্রুত পৌঁছে দেওয়াই
        আমাদের লক্ষ্য। সেরা উপাদানে তৈরি স্বাদের অনন্য অভিজ্ঞতা নিন!
      </p>
      <div className="pt-2">
        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
          আমাদের সাথে যুক্ত থাকুন
        </h4>
        <div className="flex items-center gap-3">
          {SOCIAL_LINKS.map(({ name, href, icon: Icon }) => (
            <a
              key={name}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={name}
              className="w-9 h-9 rounded-full bg-gray-800 hover:bg-red-600 text-gray-300 hover:text-white flex items-center justify-center transition-colors"
            >
              <Icon className="w-4 h-4" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

function ContactColumn() {
  return (
    <div>
      <SectionHeading title="যোগাযোগ করুন" />
      <ul className="space-y-3 text-sm">
        <li className="flex items-start gap-3">
          <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-1" />
          <span className="text-gray-400">
            ধানমন্ডি ২৭, ঢাকা-১২০৯, বাংলাদেশ
          </span>
        </li>
        <li className="flex items-center gap-3">
          <Phone className="w-4 h-4 text-red-500 shrink-0" />
          <a
            href="tel:+8801700000000"
            className="text-gray-400 hover:text-red-500 transition-colors"
          >
            +880 1700-000000
          </a>
        </li>
        <li className="flex items-center gap-3">
          <Mail className="w-4 h-4 text-red-500 shrink-0" />
          <a
            href="mailto:support@pizzahub.com"
            className="text-gray-400 hover:text-red-500 transition-colors"
          >
            support@pizzahub.com
          </a>
        </li>
      </ul>
    </div>
  );
}

export default async function Footer() {
  const currentYear = await getCurrentYear();

  return (
    <footer className="bg-gray-900 text-gray-300 pt-12 pb-6 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
          <BrandColumn />

          <div>
            <SectionHeading title="গুরুত্বপূর্ণ লিংক" />
            <ul className="space-y-2.5 text-sm">
              {NAV_LINKS.map(({ label, href }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="hover:text-red-500 transition-colors inline-flex items-center gap-1.5 group"
                  >
                    <ArrowRight className="w-3.5 h-3.5 text-red-500 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all" />
                    <span>{label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <SectionHeading title="সার্ভিসের সময়সূচী" />
            <ul className="space-y-3 text-sm">
              {SERVICE_HOURS.map(({ icon: Icon, title, detail }) => (
                <li key={title} className="flex items-start gap-2.5">
                  <Icon className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-white font-medium">
                      {title}
                    </span>
                    <span className="text-gray-400 text-xs">{detail}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <ContactColumn />
        </div>

        <div className="border-t border-gray-800 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-gray-500">
          <p className="text-center sm:text-left">
            © {currentYear}{" "}
            <span className="text-white font-medium">PizzaHub</span>। সর্বস্বত্ব
            সংরক্ষিত।
          </p>
          <div className="flex items-center gap-6">
            {LEGAL_LINKS.map(({ label, href }) => (
              <Link
                key={label}
                href={href}
                className="hover:text-gray-300 transition-colors"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
