"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  Menu,
  Search,
  ShoppingCart,
  User,
  ShieldCheck,
  X,
  ChevronDown,
} from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";

const LOGO =
  "https://dahlqmbcazlotvybyykx.supabase.co/storage/v1/object/public/branding/rebox-logo.png";

const marketplaceCategories = [
  { name: "Great Deals", href: "/products/great-deals" },
  { name: "Smartphones", href: "/products/smartphones" },
  { name: "Laptops", href: "/products/laptops" },
  { name: "Tablets", href: "/products/tablets" },
  { name: "Gaming", href: "/products/gaming" },
  { name: "Smartwatches", href: "/products/smartwatches" },
  { name: "Audio", href: "/products/audio" },
  { name: "Accessories", href: "/products/accessories" },
];

const navLinks = [
  { name: "Trade In", href: "/trade-in" },
  { name: "About", href: "/about" },
  { name: "Support", href: "/support" },
];

function CartLink({ mobile = false }: { mobile?: boolean }) {
  const { count } = useCart();

  const size = mobile ? "h-11 w-11" : "h-12 w-12";

  return (
    <Link
      href="/cart"
      aria-label={`Shopping cart, ${count} items`}
      className={`relative flex ${size} shrink-0 items-center justify-center rounded-full border border-[#ececec] bg-white transition-colors hover:bg-[#fafafa]`}
    >
      <ShoppingCart className="h-5 w-5 text-[#111111]" />

      {count > 0 && (
        <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#6b50c9] px-1 text-[10px] font-bold text-white">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}

function SearchBox({ mobile = false }: { mobile?: boolean }) {
  return (
    <div
      className={`group relative flex ${
        mobile ? "h-12" : "h-14"
      } w-full items-center rounded-full p-[1px]`}
    >
      <div className="absolute inset-0 rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-400 to-violet-500 opacity-0 transition-opacity group-focus-within:opacity-100" />

      <div
        className={`relative flex h-full w-full items-center rounded-full border border-[#e7e7e8] bg-[#f8f8fb] ${
          mobile ? "px-4" : "px-6"
        } transition-colors group-focus-within:border-transparent group-focus-within:bg-white`}
      >
        <Search className="mr-3 h-5 w-5 shrink-0 text-gray-400" />

        <input
          type="search"
          placeholder={mobile ? "Search..." : "Search devices, brands or IMEI..."}
          aria-label="Search products"
          className={`w-full min-w-0 bg-transparent font-medium text-[#111111] outline-none placeholder:text-gray-400 ${
            mobile ? "text-sm" : "text-[15px]"
          }`}
        />
      </div>
    </div>
  );
}

function VerifyLink() {
  return (
    <Link
      href="/device"
      className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-full border border-[#ececec] bg-white px-4 text-sm font-semibold text-[#111111] transition-colors hover:bg-[#fafafa]"
    >
      <ShieldCheck className="h-4 w-4" />
      Rebox Verify
    </Link>
  );
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileMarketplaceOpen, setMobileMarketplaceOpen] = useState(false);

  const closeMobileMenu = () => {
    setMenuOpen(false);
    setMobileMarketplaceOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-[#ececec] bg-white/95 backdrop-blur-xl">
        {/* DESKTOP NAVIGATION */}
        <div className="hidden lg:block">
          <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-8 px-6">
            <Link href="/" className="shrink-0">
              <Image
                src={LOGO}
                alt="Rebox"
                width={150}
                height={42}
                priority
                className="h-auto w-auto object-contain"
              />
            </Link>

            <div className="flex flex-1 justify-center">
              <div className="w-full max-w-3xl">
                <SearchBox />
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <CartLink />

              <button
                type="button"
                aria-label="Account"
                className="flex h-12 w-12 items-center justify-center rounded-full border border-[#ececec] bg-white transition-colors hover:bg-[#fafafa]"
              >
                <User className="h-5 w-5 text-[#111111]" />
              </button>
            </div>
          </div>

          {/* DESKTOP CATEGORY LINKS */}
          <nav className="border-t border-[#f1f0f3]">
            <div className="mx-auto flex h-12 max-w-7xl items-center justify-between gap-6 px-6">
              <div className="flex h-full items-center gap-7">
                {marketplaceCategories.map((category) => (
                  <Link
                    key={category.name}
                    href={category.href}
                    className="whitespace-nowrap text-[13px] font-medium text-[#45404e] transition-colors hover:text-[#6b50c9]"
                  >
                    {category.name}
                  </Link>
                ))}
              </div>

              <div className="flex shrink-0 items-center gap-6">
                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    href={link.href}
                    className="whitespace-nowrap text-[13px] font-medium text-[#45404e] transition-colors hover:text-[#6b50c9]"
                  >
                    {link.name}
                  </Link>
                ))}
              </div>
            </div>
          </nav>
        </div>

        {/* MOBILE NAVIGATION */}
        <div className="lg:hidden">
          {/* TOP ROW */}
          <div className="flex h-[88px] items-center justify-between gap-3 px-4">
            <button
              type="button"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#ececec] bg-white"
            >
              <Menu className="h-6 w-6 text-[#111111]" />
            </button>

            <Link href="/" className="flex min-w-0 flex-1 justify-center">
              <Image
                src={LOGO}
                alt="Rebox"
                width={150}
                height={44}
                priority
                className="h-auto max-h-11 w-auto max-w-full object-contain"
              />
            </Link>

            <div className="flex shrink-0 items-center gap-2">
              <CartLink mobile />

              <button
                type="button"
                aria-label="Account"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#ececec] bg-white"
              >
                <User className="h-5 w-5 text-[#111111]" />
              </button>
            </div>
          </div>

          {/* SEARCH AND VERIFY ROW */}
          <div className="flex items-center gap-3 px-4 pb-4">
            <div className="min-w-0 flex-1">
              <SearchBox mobile />
            </div>

            <VerifyLink />
          </div>
        </div>
      </header>

      {/* MOBILE MENU OVERLAY */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={closeMobileMenu}
        >
          <div
            className="absolute inset-y-0 left-0 flex h-full w-full max-w-md flex-col overflow-y-auto bg-white"
            onClick={(event) => event.stopPropagation()}
          >
            {/* MENU HEADER */}
            <div className="flex items-center justify-between border-b border-[#f1f1f1] px-5 py-5">
              <Link href="/" onClick={closeMobileMenu} className="shrink-0">
                <Image
                  src={LOGO}
                  alt="Rebox"
                  width={125}
                  height={36}
                  priority
                  className="h-auto w-auto object-contain"
                />
              </Link>

              <button
                type="button"
                aria-label="Close menu"
                onClick={closeMobileMenu}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#ececec]"
              >
                <X className="h-5 w-5 text-[#111111]" />
              </button>
            </div>

            {/* MENU LINKS */}
            <div className="flex flex-col px-5 pb-10 pt-2">
              <button
                type="button"
                aria-expanded={mobileMarketplaceOpen}
                onClick={() =>
                  setMobileMarketplaceOpen((current) => !current)
                }
                className="flex items-center justify-between border-b border-[#f3f3f3] py-5 text-left text-lg font-medium tracking-tight text-[#111111]"
              >
                <span>Marketplace</span>
                <ChevronDown
                  className={`h-5 w-5 transition-transform ${
                    mobileMarketplaceOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {mobileMarketplaceOpen && (
                <div className="border-b border-[#f3f3f3] pb-2">
                  {marketplaceCategories.map((category) => (
                    <Link
                      key={category.name}
                      href={category.href}
                      onClick={closeMobileMenu}
                      className="block py-4 pl-5 text-base text-[#666]"
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>
              )}

              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={closeMobileMenu}
                  className="border-b border-[#f3f3f3] py-5 text-lg font-medium tracking-tight text-[#111111]"
                >
                  {link.name}
                </Link>
              ))}

              <Link
                href="/device"
                onClick={closeMobileMenu}
                className="mt-5 flex items-center gap-3 rounded-xl bg-[#f5f2fc] px-4 py-4 text-sm font-semibold text-[#5d46ad]"
              >
                <ShieldCheck className="h-5 w-5" />
                Rebox Verify
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
