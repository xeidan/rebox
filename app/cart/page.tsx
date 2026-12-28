"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Gamepad2,
  Headphones,
  Laptop,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Tablet,
  Trash2,
  Truck,
} from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";

function money(value: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

const QUICK_CATEGORIES = [
  { label: "Smartphones", href: "/products/smartphones", icon: Smartphone },
  { label: "Laptops", href: "/products/laptops", icon: Laptop },
  { label: "Tablets", href: "/products/tablets", icon: Tablet },
  { label: "Gaming", href: "/products/gaming", icon: Gamepad2 },
  { label: "Audio", href: "/products/audio", icon: Headphones },
];

export default function CartPage() {
  const { items, ready, count, subtotal, updateQuantity, removeItem, clearCart } =
    useCart();

  if (!ready) {
    return (
      <main className="min-h-[70vh] bg-[#f8f7fb] px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl animate-pulse space-y-6">
          <div className="h-4 w-32 rounded-full bg-[#e9e5f3]" />
          <div className="h-10 w-64 rounded-2xl bg-[#e9e5f3]" />
          <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
            <div className="h-72 rounded-3xl bg-white" />
            <div className="h-80 rounded-3xl bg-white" />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f7fb] pb-20 text-[#211832]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/products"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#646170] transition hover:text-[#6b50c9]"
        >
          <ArrowLeft size={16} /> Continue shopping
        </Link>

        {/* Page Heading */}
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#6b50c9]">
              Your selection
            </p>
            <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#211832] sm:text-4xl">
              Shopping cart
            </h1>
            <p className="mt-1.5 text-sm text-[#646170]">
              {count === 0
                ? "No devices added yet"
                : `${count} ${count === 1 ? "item" : "items"} ready for checkout`}
            </p>
          </div>

          {items.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e5e0f0] bg-white px-4 py-2 text-xs font-semibold text-[#646170] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 size={13} /> Clear cart
            </button>
          )}
        </div>

        {/* Empty State */}
        {items.length === 0 ? (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="relative mt-10 overflow-hidden rounded-[2rem] border border-[#e8e3f3] bg-white px-6 py-16 text-center shadow-[0_24px_60px_-32px_rgba(33,24,50,0.18)] sm:py-20"
          >
            {/* Subtle brand glow backdrop */}
            <div
              aria-hidden
              className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-gradient-to-tr from-[#38bdf8]/20 via-[#6b50c9]/20 to-[#a855f7]/20 blur-3xl"
            />

            <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-[#f3f0ff] via-[#ece7ff] to-[#e0f2fe] text-[#6b50c9] shadow-inner ring-1 ring-[#6b50c9]/15">
              <ShoppingBag size={32} strokeWidth={1.8} />
            </div>

            <h2 className="relative mt-6 text-2xl font-extrabold tracking-tight text-[#211832]">
              Your cart is empty
            </h2>
            <p className="relative mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-[#646170]">
              Explore verified pre-owned smartphones, laptops, tablets, and more—every
              device is inspected and backed by Rebox Verify.
            </p>

            <Link
              href="/products"
              className="relative mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-[#6b50c9] px-7 text-sm font-bold text-white shadow-[0_12px_28px_-10px_rgba(107,80,201,0.65)] transition hover:-translate-y-0.5 hover:bg-[#5a40b5]"
            >
              Explore marketplace <ArrowRight size={16} />
            </Link>

            {/* Quick Category Pills */}
            <div className="relative mx-auto mt-10 max-w-2xl border-t border-[#f1eef6] pt-8">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#898493]">
                Popular categories
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                {QUICK_CATEGORIES.map(({ label, href, icon: Icon }) => (
                  <Link
                    key={label}
                    href={href}
                    className="inline-flex items-center gap-2 rounded-full border border-[#ebe7f4] bg-[#faf9fd] px-4 py-2 text-xs font-semibold text-[#211832] transition hover:border-[#6b50c9]/40 hover:bg-[#f3f0ff] hover:text-[#6b50c9]"
                  >
                    <Icon size={14} className="text-[#6b50c9]" />
                    {label}
                  </Link>
                ))}
              </div>
            </div>
          </motion.section>
        ) : (
          /* Populated Two-Column Cart */
          <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_380px]">
            {/* Items List */}
            <section className="overflow-hidden rounded-[2rem] border border-[#e8e3f3] bg-white shadow-[0_18px_50px_-32px_rgba(33,24,50,0.16)]">
              <div className="flex items-center justify-between border-b border-[#f1eef6] px-5 py-4 sm:px-7">
                <h2 className="text-sm font-bold text-[#211832]">
                  Cart items ({count})
                </h2>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f3f0ff] px-3 py-1 text-[11px] font-semibold text-[#6b50c9]">
                  <ShieldCheck size={13} /> Rebox Verified
                </span>
              </div>

              <div className="divide-y divide-[#f1eef6]">
                <AnimatePresence initial={false}>
                  {items.map((item) => {
                    const specs = [item.storage, item.colour, item.condition].filter(
                      Boolean
                    );
                    const lineTotal = item.price * item.quantity;
                    const lowStock = item.stock > 0 && item.stock <= 3;

                    return (
                      <motion.article
                        key={item.variantId}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, height: 0, overflow: "hidden" }}
                        transition={{ duration: 0.2 }}
                        className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-7"
                      >
                        <Link
                          href={`/product/${item.slug}`}
                          className="relative h-36 w-full shrink-0 overflow-hidden rounded-2xl border border-[#f0edf6] bg-[#f8f7fb] transition hover:border-[#6b50c9]/30 sm:h-32 sm:w-32"
                        >
                          {item.image ? (
                            <Image
                              src={item.image}
                              alt={item.title}
                              fill
                              sizes="128px"
                              className="object-contain p-3 transition duration-300 hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-xs text-[#9993a2]">
                              No image
                            </div>
                          )}
                        </Link>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#6b50c9]">
                              {item.brand}
                            </p>
                            {lowStock && (
                              <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                                Only {item.stock} left
                              </span>
                            )}
                          </div>

                          <Link
                            href={`/product/${item.slug}`}
                            className="mt-1 block text-base font-bold text-[#211832] transition hover:text-[#6b50c9] sm:text-lg"
                          >
                            {item.title}
                          </Link>

                          {specs.length > 0 && (
                            <div className="mt-2.5 flex flex-wrap gap-1.5">
                              {specs.map((spec) => (
                                <span
                                  key={spec}
                                  className="rounded-full border border-[#ebe7f4] bg-[#faf9fd] px-2.5 py-0.5 text-[11px] font-medium text-[#646170]"
                                >
                                  {spec}
                                </span>
                              ))}
                            </div>
                          )}

                          <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
                            <p className="text-lg font-extrabold tracking-tight text-[#211832]">
                              {money(lineTotal)}
                            </p>
                            {item.quantity > 1 && (
                              <span className="text-xs text-[#898493]">
                                {money(item.price)} each
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                          <div className="flex h-10 items-center rounded-full border border-[#e5e0f0] bg-[#faf9fd] p-0.5">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              disabled={item.quantity <= 1}
                              onClick={() =>
                                updateQuantity(item.variantId, item.quantity - 1)
                              }
                              className="flex h-8 w-8 items-center justify-center rounded-full text-[#211832] transition hover:bg-white hover:text-[#6b50c9] disabled:opacity-30"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="min-w-8 text-center text-sm font-bold text-[#211832]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              disabled={item.quantity >= item.stock}
                              onClick={() =>
                                updateQuantity(item.variantId, item.quantity + 1)
                              }
                              className="flex h-8 w-8 items-center justify-center rounded-full text-[#211832] transition hover:bg-white hover:text-[#6b50c9] disabled:opacity-30"
                            >
                              <Plus size={14} />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(item.variantId)}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#898493] transition hover:text-red-600"
                          >
                            <Trash2 size={14} /> Remove
                          </button>
                        </div>
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </div>
            </section>

            {/* Sticky Order Summary */}
            <aside className="rounded-[2rem] border border-[#e8e3f3] bg-white p-6 shadow-[0_24px_60px_-32px_rgba(33,24,50,0.2)] lg:sticky lg:top-28">
              <h2 className="text-lg font-extrabold tracking-tight text-[#211832]">
                Order summary
              </h2>

              <div className="mt-6 space-y-3.5 text-sm">
                <div className="flex items-center justify-between text-[#646170]">
                  <span>
                    Subtotal ({count} {count === 1 ? "item" : "items"})
                  </span>
                  <span className="font-semibold text-[#211832]">
                    {money(subtotal)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[#646170]">
                  <span>Delivery</span>
                  <span className="text-xs font-medium text-[#898493]">
                    Calculated at checkout
                  </span>
                </div>

                <div className="flex items-center justify-between text-[#646170]">
                  <span>Rebox Verify inspection</span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                    <CheckCircle2 size={13} /> Free
                  </span>
                </div>
              </div>

              <div className="mt-6 border-t border-[#f1eef6] pt-5">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-bold text-[#211832]">Total</span>
                  <span className="text-2xl font-extrabold tracking-tight text-[#211832]">
                    {money(subtotal)}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] leading-5 text-[#898493]">
                  Delivery charges and final stock availability are confirmed before
                  payment.
                </p>
              </div>

              <Link
                href="/checkout"
                className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#6b50c9] px-5 text-sm font-bold text-white shadow-[0_12px_28px_-10px_rgba(107,80,201,0.65)] transition hover:-translate-y-0.5 hover:bg-[#5a40b5]"
              >
                Continue to checkout
                <ArrowRight size={16} />
              </Link>

              {/* Trust Badges */}
              <div className="mt-5 space-y-2.5 rounded-2xl bg-[#f8f7fb] p-4 text-[11px] text-[#646170]">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck size={15} className="shrink-0 text-[#6b50c9]" />
                  <span>Every device passes multi-point verification</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Truck size={15} className="shrink-0 text-[#6b50c9]" />
                  <span>Tracked delivery right to your doorstep</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <RotateCcw size={15} className="shrink-0 text-[#6b50c9]" />
                  <span>Cart saved securely on this device</span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
