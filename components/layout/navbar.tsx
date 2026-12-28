"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ChevronRight,
  Menu,
  Search,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Store,
  RefreshCw,
  User,
  X,
  Headphones,
  Laptop,
  Smartphone,
  Tablet,
  Gamepad2,
  Watch,
  Cable,
  Wrench,
} from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";

const LOGO = "https://dahlqmbcazlotvybyykx.supabase.co/storage/v1/object/public/branding/rebox-logo.png";

type SubCategory = {
  label: string;
  href: string;
  badge?: string;
  accent: string;
};

type NavCategory = {
  id: string;
  label: string;
  href: string;
  icon: React.ReactNode;
  subcategories: SubCategory[];
  calloutTitle?: string;
  calloutText?: string;
};

const NAV_CATEGORIES: NavCategory[] = [
  {
    id: "smartphones",
    label: "Smartphones",
    href: "/products/smartphones",
    icon: <Smartphone className="h-5 w-5 text-[#6b50c9]" />,
    calloutTitle: "Trade-in",
    calloutText: "Upgrade your phone & save on your next verified device.",
    subcategories: [
      { label: "iPhone", href: "/products?search=iPhone", accent: "from-[#f3f0ff] to-[#e9e4ff]" },
      { label: "Samsung Galaxy", href: "/products?search=Samsung", accent: "from-[#eef7ff] to-[#e0f0ff]" },
      { label: "Google Pixel", href: "/products?search=Pixel", accent: "from-[#effaf5] to-[#dcf5e9]" },
      { label: "All Smartphones", href: "/products/smartphones", accent: "from-[#f8f7fb] to-[#eceaf4]" },
    ],
  },
  {
    id: "laptops",
    label: "Laptops",
    href: "/products/laptops",
    icon: <Laptop className="h-5 w-5 text-[#6b50c9]" />,
    calloutTitle: "Rebox Verify",
    calloutText: "Every laptop passes battery, screen & keyboard checks.",
    subcategories: [
      { label: "MacBook", href: "/products?search=MacBook", accent: "from-[#f3f0ff] to-[#e9e4ff]" },
      { label: "Windows Laptops", href: "/products?search=Laptop", accent: "from-[#eef7ff] to-[#e0f0ff]" },
      { label: "Gaming Laptops", href: "/products?search=Gaming+Laptop", badge: "Hot", accent: "from-[#fff1f6] to-[#ffe4ee]" },
      { label: "All Laptops", href: "/products/laptops", accent: "from-[#f8f7fb] to-[#eceaf4]" },
    ],
  },
  {
    id: "tablets",
    label: "Tablets",
    href: "/products/tablets",
    icon: <Tablet className="h-5 w-5 text-[#6b50c9]" />,
    subcategories: [
      { label: "iPad", href: "/products?search=iPad", accent: "from-[#f3f0ff] to-[#e9e4ff]" },
      { label: "Samsung Tabs", href: "/products?search=Galaxy+Tab", accent: "from-[#eef7ff] to-[#e0f0ff]" },
      { label: "All Tablets", href: "/products/tablets", accent: "from-[#f8f7fb] to-[#eceaf4]" },
    ],
  },
  {
    id: "gaming",
    label: "Gaming",
    href: "/products/gaming",
    icon: <Gamepad2 className="h-5 w-5 text-[#6b50c9]" />,
    subcategories: [
      { label: "PlayStation", href: "/products?search=PlayStation", accent: "from-[#eef7ff] to-[#e0f0ff]" },
      { label: "Xbox", href: "/products?search=Xbox", accent: "from-[#effaf5] to-[#dcf5e9]" },
      { label: "Nintendo", href: "/products?search=Nintendo", accent: "from-[#fff1f2] to-[#ffe4e6]" },
      { label: "All Gaming", href: "/products/gaming", accent: "from-[#f8f7fb] to-[#eceaf4]" },
    ],
  },
  {
    id: "smartwatches",
    label: "Smartwatches",
    href: "/products/smartwatches",
    icon: <Watch className="h-5 w-5 text-[#6b50c9]" />,
    subcategories: [
      { label: "Apple Watch", href: "/products?search=Apple+Watch", accent: "from-[#f3f0ff] to-[#e9e4ff]" },
      { label: "Galaxy Watch", href: "/products?search=Galaxy+Watch", accent: "from-[#eef7ff] to-[#e0f0ff]" },
      { label: "All Watches", href: "/products/smartwatches", accent: "from-[#f8f7fb] to-[#eceaf4]" },
    ],
  },
  {
    id: "audio",
    label: "Audio",
    href: "/products/audio",
    icon: <Headphones className="h-5 w-5 text-[#6b50c9]" />,
    subcategories: [
      { label: "AirPods", href: "/products?search=AirPods", accent: "from-[#f3f0ff] to-[#e9e4ff]" },
      { label: "Headphones", href: "/products?search=Headphones", accent: "from-[#eef7ff] to-[#e0f0ff]" },
      { label: "Speakers", href: "/products?search=Speaker", accent: "from-[#effaf5] to-[#dcf5e9]" },
    ],
  },
  {
    id: "accessories",
    label: "Accessories",
    href: "/products/accessories",
    icon: <Cable className="h-5 w-5 text-[#6b50c9]" />,
    subcategories: [
      { label: "Chargers & Cables", href: "/products?search=Charger", accent: "from-[#f8f7fb] to-[#eceaf4]" },
      { label: "Cases & Covers", href: "/products?search=Case", accent: "from-[#f3f0ff] to-[#e9e4ff]" },
      { label: "All Accessories", href: "/products/accessories", accent: "from-[#eef7ff] to-[#e0f0ff]" },
    ],
  },
];

const SERVICES = [
  {
    title: "Rebox Verify",
    desc: "70-point hardware & battery check",
    href: "/device",
    icon: <ShieldCheck className="h-6 w-6 text-[#6b50c9]" />,
    bg: "from-[#f3f0ff] to-[#e8e2ff]",
  },
  {
    title: "Trade-in",
    desc: "Swap your old device for credit",
    href: "/device",
    icon: <RefreshCw className="h-6 w-6 text-sky-600" />,
    bg: "from-[#eff8ff] to-[#dff0ff]",
  },
  {
    title: "Warranty Protection",
    desc: "Buyer coverage on every order",
    href: "/#faq",
    icon: <Wrench className="h-6 w-6 text-emerald-600" />,
    bg: "from-[#effaf5] to-[#ddf5e9]",
  },
];

function SearchBar({ mobile = false }: { mobile?: boolean }) {
  const [query, setQuery] = useState("");
  const router = useRouter();

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const value = query.trim();
    if (!value) return;
    router.push(`/products?search=${encodeURIComponent(value)}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className={`rebox-search-shell group flex w-full items-center rounded-full px-1.5 transition-all duration-300 ${
        mobile ? "h-[44px]" : "h-[46px] max-w-[580px]"
      }`}
    >
      <button
        type="submit"
        aria-label="Submit search"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#898493] transition-colors duration-200 hover:text-[#6b50c9] group-focus-within:text-[#6b50c9]"
      >
        <Search className="h-[18px] w-[18px]" strokeWidth={1.9} />
      </button>

      <input
        type="text"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={mobile ? "Search devices..." : "Search devices, brands and models"}
        aria-label="Search products"
        className="h-full min-w-0 flex-1 bg-transparent pr-3 text-[14px] font-medium tracking-[-0.01em] text-[#211832] outline-none placeholder:font-normal placeholder:text-[#9690a0]"
      />

      {query && (
        <button
          type="button"
          onClick={() => setQuery("")}
          aria-label="Clear search"
          className="mr-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#8d8796] transition hover:bg-[#f2eff8] hover:text-[#6b50c9]"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </form>
  );
}

function CartLink() {
  const { count } = useCart();

  return (
    <Link
      href="/cart"
      aria-label="Shopping cart"
      className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#ecebf0] bg-white text-[#211832] transition hover:border-[#6b50c9]/40 hover:text-[#6b50c9]"
    >
      <ShoppingCart className="h-[18px] w-[18px]" strokeWidth={1.9} />
      {count > 0 && (
        <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#6b50c9] px-1 text-[10px] font-bold text-white shadow-sm">
          {count}
        </span>
      )}
    </Link>
  );
}

export default function Navbar() {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileView, setMobileView] = useState<"root" | "shop" | "services">("root");
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openMenu = (id: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setActiveMenu(id);
  };

  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setActiveMenu(null), 140);
  };

  const toggleMenuClick = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setActiveMenu((prev) => (prev === id ? null : id));
  };

  const activeCategory = NAV_CATEGORIES.find((c) => c.id === activeMenu);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const closeMobile = () => {
    setMobileOpen(false);
    setTimeout(() => setMobileView("root"), 220);
  };

  return (
    <>
      <header
        className="sticky top-0 z-50 border-b border-[#ecebf0] bg-white/95 backdrop-blur-md"
        onMouseLeave={scheduleClose}
      >
        {/* Top Row: Logo, Search, Actions */}
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#ecebf0] text-[#211832] transition hover:border-[#6b50c9]/40 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link href="/" aria-label="REBOX home" className="shrink-0">
              <Image
                src={LOGO}
                alt="Rebox"
                width={125}
                height={38}
                priority
                className="h-auto w-[108px] object-contain sm:w-[125px]"
              />
            </Link>
          </div>

          <div className="hidden flex-1 justify-center px-6 lg:flex">
            <SearchBar />
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/device"
              className="hidden items-center gap-1.5 rounded-full bg-[#f4f1fc] px-3.5 py-2 text-xs font-bold text-[#6b50c9] transition hover:bg-[#eae4fa] sm:inline-flex"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Rebox Verify
            </Link>
            <CartLink />
            <Link
              href="/account"
              aria-label="Account"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#ecebf0] bg-white text-[#211832] transition hover:border-[#6b50c9]/40 hover:text-[#6b50c9]"
            >
              <User className="h-[18px] w-[18px]" strokeWidth={1.9} />
            </Link>
          </div>
        </div>

        {/* Mobile Search Row */}
        <div className="px-4 pb-3 lg:hidden">
          <SearchBar mobile />
        </div>

        {/* Desktop Category Strip */}
        <nav className="hidden border-t border-[#f3f2f6] lg:block">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6">
            <div className="flex items-center gap-6">
              <Link
                href="/products"
                className="flex items-center gap-1.5 border-b-2 border-transparent py-3 text-[13px] font-semibold text-[#6b50c9] transition hover:border-[#6b50c9]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Great Deals
              </Link>

              {NAV_CATEGORIES.map((cat) => {
                const isActive = activeMenu === cat.id;
                return (
                  <Link
                    key={cat.id}
                    href={cat.href}
                    onMouseEnter={() => openMenu(cat.id)}
                    onFocus={() => openMenu(cat.id)}
                    onClick={(e) => toggleMenuClick(e, cat.id)}
                    className={`border-b-2 py-3 text-[13px] font-medium transition-colors ${
                      isActive
                        ? "border-[#211832] text-[#211832]"
                        : "border-transparent text-[#646170] hover:text-[#211832]"
                    }`}
                  >
                    {cat.label}
                  </Link>
                );
              })}
            </div>

            <div className="flex items-center gap-5 text-[13px] font-medium text-[#646170]">
              <Link href="/device" className="transition hover:text-[#211832]">
                Trade-in
              </Link>
              <Link href="/#faq" className="transition hover:text-[#211832]">
                Support
              </Link>
            </div>
          </div>
        </nav>

        {/* Desktop Full-Width Mega Menu */}
        <AnimatePresence>
          {activeCategory && (
            <motion.div
              onMouseEnter={() => closeTimer.current && clearTimeout(closeTimer.current)}
              onMouseLeave={scheduleClose}
              initial={{ opacity: 0, y: -12, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.99 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-0 top-full z-50 hidden border-b border-[#ecebf0] bg-white shadow-[0_24px_60px_-20px_rgba(33,24,50,0.2)] lg:block"
            >
              <div className="mx-auto grid max-w-7xl grid-cols-12 gap-8 px-6 py-8">
                {/* Left Rail: Good to know */}
                <div className="col-span-3 border-r border-[#f1eff6] pr-6">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#898493]">
                    Good to know
                  </p>
                  <div className="mt-4 space-y-4">
                    <Link
                      href="/device"
                      onClick={() => setActiveMenu(null)}
                      className="flex items-start gap-3 rounded-xl p-2 transition hover:bg-[#f8f7fb]"
                    >
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f4f1fc] text-[#6b50c9]">
                        <RefreshCw className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-[#211832]">
                          {activeCategory.calloutTitle ?? "Trade-in"}
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#646170]">
                          {activeCategory.calloutText ??
                            "Swap your current device for instant credit on Rebox."}
                        </p>
                      </div>
                    </Link>

                    <Link
                      href="/device"
                      onClick={() => setActiveMenu(null)}
                      className="flex items-start gap-3 rounded-xl p-2 transition hover:bg-[#f8f7fb]"
                    >
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                        <ShieldCheck className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-[#211832]">Rebox Verify</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#646170]">
                          Every device passes our multi-point inspection before shipping.
                        </p>
                      </div>
                    </Link>
                  </div>
                </div>

                {/* Right Grid: Subcategories */}
                <div className="col-span-9">
                  <div className="mb-5 flex items-center justify-between">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#898493]">
                      Categories
                    </p>
                    <Link
                      href={activeCategory.href}
                      onClick={() => setActiveMenu(null)}
                      className="text-xs font-bold text-[#211832] underline decoration-[#6b50c9]/40 underline-offset-4 transition hover:text-[#6b50c9]"
                    >
                      See all
                    </Link>
                  </div>

                  <div className="grid grid-cols-4 gap-4">
                    {activeCategory.subcategories.map((sub, idx) => (
                      <motion.div
                        key={sub.label}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.04, duration: 0.2, ease: "easeOut" }}
                      >
                      <Link
                        href={sub.href}
                        onClick={() => setActiveMenu(null)}
                        className="group flex flex-col gap-2.5"
                      >
                        <div
                          className={`relative flex aspect-[4/3] items-center justify-center rounded-2xl bg-gradient-to-br ${sub.accent} p-4 transition duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md`}
                        >
                          {sub.badge && (
                            <span className="absolute right-2.5 top-2.5 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#6b50c9] shadow-sm">
                              {sub.badge}
                            </span>
                          )}
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/80 shadow-sm backdrop-blur">
                            {activeCategory.icon}
                          </div>
                        </div>
                        <span className="text-sm font-semibold text-[#211832] transition group-hover:text-[#6b50c9]">
                          {sub.label}
                        </span>
                      </Link>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Desktop Dim Backdrop */}
      <AnimatePresence>
        {activeCategory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setActiveMenu(null)}
            className="fixed inset-0 z-40 hidden bg-[#211832]/30 backdrop-blur-[1px] lg:block"
          />
        )}
      </AnimatePresence>

      {/* Mobile Full-Screen Drill-Down Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex bg-[#211832]/40 lg:hidden"
          >
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="flex h-full w-full max-w-sm flex-col bg-white shadow-2xl"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-[#ecebf0] px-5 py-4">
                {mobileView === "root" ? (
                  <Link href="/" onClick={closeMobile} aria-label="REBOX home" className="shrink-0">
                    <Image
                      src={LOGO}
                      alt="Rebox"
                      width={125}
                      height={38}
                      className="h-auto w-[108px] object-contain"
                    />
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setMobileView("root")}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#ecebf0] text-[#211832]"
                    aria-label="Back"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                )}

                {mobileView !== "root" && (
                  <span className="text-sm font-bold text-[#211832]">
                    {mobileView === "shop" ? "Shop" : "Services"}
                  </span>
                )}

                <button
                  type="button"
                  onClick={closeMobile}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#ecebf0] text-[#211832]"
                  aria-label="Close menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Drawer Body */}
              <div className="flex-1 overflow-y-auto">
                {mobileView === "root" && (
                  <div>
                    <div className="flex items-center justify-between bg-[#f8f7fb] px-5 py-3 text-xs font-semibold text-[#646170]">
                      <span className="rounded-full border border-[#e5e2ef] bg-white px-3 py-1 text-[#211832]">
                        NG · NGN
                      </span>
                      <span>Lagos, Nigeria</span>
                    </div>

                    <div className="divide-y divide-[#f3f2f6] px-5 py-2">
                      <Link
                        href="/products"
                        onClick={closeMobile}
                        className="flex items-center gap-3.5 py-4 text-sm font-bold text-[#6b50c9]"
                      >
                        <Sparkles className="h-5 w-5" />
                        Great deals
                      </Link>

                      <button
                        type="button"
                        onClick={() => setMobileView("shop")}
                        className="flex w-full items-center justify-between py-4 text-left text-sm font-semibold text-[#211832]"
                      >
                        <span className="flex items-center gap-3.5">
                          <Store className="h-5 w-5 text-[#646170]" />
                          Shop
                        </span>
                        <ChevronRight className="h-4 w-4 text-[#898493]" />
                      </button>

                      <Link
                        href="/device"
                        onClick={closeMobile}
                        className="flex items-center gap-3.5 py-4 text-sm font-semibold text-[#211832]"
                      >
                        <RefreshCw className="h-5 w-5 text-[#646170]" />
                        Trade-in
                      </Link>

                      <button
                        type="button"
                        onClick={() => setMobileView("services")}
                        className="flex w-full items-center justify-between py-4 text-left text-sm font-semibold text-[#211832]"
                      >
                        <span className="flex items-center gap-3.5">
                          <ShieldCheck className="h-5 w-5 text-[#646170]" />
                          Services
                        </span>
                        <ChevronRight className="h-4 w-4 text-[#898493]" />
                      </button>
                    </div>

                    <div className="mt-4 space-y-4 border-t border-[#f3f2f6] px-5 py-5 text-sm font-semibold text-[#211832]">
                      <Link href="/device" onClick={closeMobile} className="block">
                        Rebox Verify
                      </Link>
                      <Link href="/#reviews" onClick={closeMobile} className="block">
                        Reviews
                      </Link>
                      <Link href="/#faq" onClick={closeMobile} className="block">
                        Need help?
                      </Link>
                    </div>
                  </div>
                )}

                {mobileView === "shop" && (
                  <div className="divide-y divide-[#f3f2f6] px-5 py-2">
                    {NAV_CATEGORIES.map((cat) => (
                      <Link
                        key={cat.id}
                        href={cat.href}
                        onClick={closeMobile}
                        className="flex items-center justify-between py-4 text-sm font-semibold text-[#211832]"
                      >
                        <span>{cat.label}</span>
                        <ChevronRight className="h-4 w-4 text-[#898493]" />
                      </Link>
                    ))}
                  </div>
                )}

                {mobileView === "services" && (
                  <div className="grid grid-cols-2 gap-4 p-5">
                    {SERVICES.map((svc) => (
                      <Link
                        key={svc.title}
                        href={svc.href}
                        onClick={closeMobile}
                        className="flex flex-col gap-2"
                      >
                        <div
                          className={`flex aspect-[4/3] items-center justify-center rounded-2xl bg-gradient-to-br ${svc.bg}`}
                        >
                          {svc.icon}
                        </div>
                        <p className="text-sm font-bold text-[#211832]">{svc.title}</p>
                        <p className="text-[11px] leading-snug text-[#646170]">{svc.desc}</p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </motion.aside>
            <div className="flex-1" onClick={closeMobile} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
