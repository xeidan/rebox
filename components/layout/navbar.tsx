"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  Menu,
  Search,
  ShoppingCart,
  ShieldCheck,
  X,
  ChevronDown,
  ArrowRight,
} from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import AccountMenu from "@/components/account/account-menu";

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

function SearchBox({ mobile = false }: { mobile?: boolean }) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = query.trim();
    if (!value) return;
    router.push(`/products?search=${encodeURIComponent(value)}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className={`rebox-search-shell group flex w-full items-center rounded-full p-[5px] transition-all duration-300 ${mobile ? "h-[46px]" : "h-[56px] max-w-[620px]"}`}
    >
      <div className="flex h-full w-11 shrink-0 items-center justify-center text-[#898493] transition-colors duration-300 group-focus-within:text-[#6b50c9]">
        <Search className="h-[19px] w-[19px]" strokeWidth={1.8} />
      </div>

      <input
        type="text"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={mobile ? "Search devices..." : "Search devices, brands and models"}
        aria-label="Search products"
        className="h-full min-w-0 flex-1 bg-transparent text-[14px] font-medium tracking-[-0.01em] text-[#211e27] outline-none placeholder:font-normal placeholder:text-[#a09ba8]"
      />

      {query && (
        <button
          type="button"
          onClick={() => setQuery("")}
          aria-label="Clear search"
          className="mr-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#8d8796] transition hover:bg-[#f2eff8] hover:text-[#5036a8]"
        >
          <X className="h-4 w-4" />
        </button>
      )}

      <button
        type="submit"
        disabled={!query.trim()}
        aria-label="Submit product search"
        className="rebox-search-submit flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full text-white transition-all duration-300 hover:-translate-y-px hover:shadow-[0_7px_18px_rgba(107,80,201,0.32)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
      >
        <ArrowRight className="h-[19px] w-[19px]" strokeWidth={2.2} />
      </button>
    </form>
  );
}

function CartLink({ mobile = false }: { mobile?: boolean }) {
  const { count } = useCart();

  return (
    <Link
      href="/cart"
      aria-label={`Shopping cart, ${count} items`}
      className={`relative flex shrink-0 items-center justify-center rounded-full border border-[#eceaf0] bg-white text-[#25212d] transition hover:border-[#d8d0ed] hover:bg-[#faf9fc] ${
        mobile ? "h-10 w-10" : "h-10 w-10"
      }`}
    >
      <ShoppingCart className="h-[18px] w-[18px]" />

      {count > 0 && (
        <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#6b50c9] px-1 text-[10px] font-bold text-white">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}

function VerifyLink({ mobile = false }: { mobile?: boolean }) {
  return (
    <Link
      href="/device"
      className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full text-sm font-semibold transition ${
        mobile
          ? "h-11 border border-[#e9e5f2] bg-[#f7f5fc] px-3.5 text-[#5b43b2] hover:bg-[#f0ecfa]"
          : "h-10 bg-[#f5f2fb] px-4 text-[#5b43b2] hover:bg-[#eee9f8]"
      }`}
    >
      <ShieldCheck className="h-[17px] w-[17px]" />
      <span>Rebox Verify</span>
    </Link>
  );
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileMarketplaceOpen, setMobileMarketplaceOpen] = useState(false);

  function closeMobileMenu() {
    setMenuOpen(false);
    setMobileMarketplaceOpen(false);
  }

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-[#eeedf1] bg-white/95 backdrop-blur-xl">
        {/* Desktop navigation */}
        <div className="hidden lg:block">
          <div className="mx-auto flex h-[68px] max-w-[1440px] items-center gap-8 px-7 xl:px-10">
            <Link href="/" aria-label="REBOX home" className="shrink-0">
              <Image
                src={LOGO}
                alt="Rebox"
                width={125}
                height={38}
                priority
                className="h-auto w-[112px] object-contain"
              />
            </Link>

            <div className="flex min-w-0 flex-1 justify-center">
              <SearchBox />
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <VerifyLink />
              <CartLink />
              <AccountMenu />
            </div>
          </div>

          <nav
            aria-label="Main navigation"
            className="border-t border-[#f1f0f3]"
          >
            <div className="mx-auto flex h-[42px] max-w-[1440px] items-center justify-between gap-5 px-7 xl:px-10">
              <div className="flex h-full items-center gap-6 xl:gap-7">
                {marketplaceCategories.map((category) => (
                  <Link
                    key={category.name}
                    href={category.href}
                    className="whitespace-nowrap text-[12px] font-medium text-[#625e69] transition-colors hover:text-[#6b50c9]"
                  >
                    {category.name}
                  </Link>
                ))}
              </div>

              <div className="flex shrink-0 items-center gap-5">
                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    href={link.href}
                    className="whitespace-nowrap text-[12px] font-medium text-[#77727f] transition-colors hover:text-[#6b50c9]"
                  >
                    {link.name}
                  </Link>
                ))}
              </div>
            </div>
          </nav>
        </div>

        {/* Mobile navigation */}
        <div className="lg:hidden">
          <div className="flex h-[68px] items-center justify-between gap-3 px-4">
            <button
              type="button"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#eceaf0] bg-white text-[#25212d]"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link
              href="/"
              aria-label="REBOX home"
              className="flex min-w-0 flex-1 justify-center"
            >
              <Image
                src={LOGO}
                alt="Rebox"
                width={125}
                height={38}
                priority
                className="h-auto max-h-9 w-auto max-w-full object-contain"
              />
            </Link>

            <div className="flex shrink-0 items-center gap-2">
              <CartLink mobile />
              <AccountMenu mobile />
            </div>
          </div>

          <div className="flex items-center gap-2.5 px-4 pb-3">
            <div className="min-w-0 flex-1">
              <SearchBox mobile />
            </div>
            <VerifyLink mobile />
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-[100] bg-[#17151c]/40 backdrop-blur-[3px] lg:hidden"
          onClick={closeMobileMenu}
        >
          <div
            className="absolute inset-y-0 left-0 flex h-full w-full max-w-[380px] flex-col overflow-y-auto border-r border-[#eeedf1] bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex h-[68px] items-center justify-between border-b border-[#f0eef2] px-5">
              <Link href="/" onClick={closeMobileMenu}>
                <Image
                  src={LOGO}
                  alt="Rebox"
                  width={125}
                  height={38}
                  className="h-auto w-[108px] object-contain"
                />
              </Link>

              <button
                type="button"
                aria-label="Close menu"
                onClick={closeMobileMenu}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#eceaf0] text-[#35313d] transition hover:bg-[#f8f7fa]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-col px-5 pb-10 pt-3">
              <button
                type="button"
                aria-expanded={mobileMarketplaceOpen}
                onClick={() =>
                  setMobileMarketplaceOpen((current) => !current)
                }
                className="flex items-center justify-between border-b border-[#f0eef2] py-5 text-left text-[17px] font-semibold tracking-tight text-[#211e27]"
              >
                <span>Shop devices</span>
                <ChevronDown
                  className={`h-5 w-5 text-[#77727f] transition-transform duration-200 ${
                    mobileMarketplaceOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {mobileMarketplaceOpen && (
                <div className="border-b border-[#f0eef2] bg-[#faf9fc] px-3 py-2">
                  {marketplaceCategories.map((category) => (
                    <Link
                      key={category.name}
                      href={category.href}
                      onClick={closeMobileMenu}
                      className="block rounded-lg px-3 py-3 text-sm font-medium text-[#625e69] transition hover:bg-[#f1eef8] hover:text-[#6b50c9]"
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
                  className="border-b border-[#f0eef2] py-5 text-[17px] font-semibold tracking-tight text-[#211e27] transition-colors hover:text-[#6b50c9]"
                >
                  {link.name}
                </Link>
              ))}

              <Link
                href="/products"
                onClick={closeMobileMenu}
                className="mt-6 flex items-center justify-between rounded-xl bg-[#f7f5fb] px-4 py-4 text-sm font-semibold text-[#5b43b2] transition hover:bg-[#f0ecfa]"
              >
                <span>Explore all devices</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/device"
                onClick={closeMobileMenu}
                className="mt-3 flex items-center gap-3 rounded-xl border border-[#ece7f5] px-4 py-4 text-sm font-semibold text-[#5b43b2] transition hover:bg-[#faf9fc]"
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
