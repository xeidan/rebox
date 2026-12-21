"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";

function money(value: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function CartPage() {
  const { items, ready, count, subtotal, updateQuantity, removeItem } = useCart();

  if (!ready) {
    return <main className="min-h-[60vh] bg-[#f8f7fb]" />;
  }

  return (
    <main className="min-h-screen bg-[#f8f7fb] pb-16 text-[#211a32]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/products"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#716b7c] hover:text-[#6b50c9]"
        >
          <ArrowLeft size={16} /> Continue shopping
        </Link>

        <div className="mt-7 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6b50c9]">
              Your selection
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Shopping cart
            </h1>
            <p className="mt-2 text-sm text-[#898395]">
              {count} {count === 1 ? "item" : "items"} in your cart
            </p>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-[#eeeaf4] bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f2effa] text-[#6b50c9]">
              <ShoppingBag size={28} />
            </div>
            <h2 className="mt-5 text-xl font-bold">Your cart is empty</h2>
            <p className="mt-2 text-sm text-[#898395]">
              Find your next device in the REBOX marketplace.
            </p>
            <Link
              href="/products"
              className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-[#211832] px-6 text-sm font-semibold text-white hover:bg-[#6b50c9]"
            >
              Explore products <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_360px]">
            <section className="overflow-hidden rounded-3xl border border-[#eeeaf4] bg-white">
              <div className="border-b border-[#f0edf4] px-5 py-4 sm:px-7">
                <h2 className="text-sm font-bold">Cart items</h2>
              </div>

              <div className="divide-y divide-[#f0edf4]">
                {items.map((item) => (
                  <article
                    key={item.variantId}
                    className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:p-7"
                  >
                    <Link
                      href={`/product/${item.slug}`}
                      className="relative h-32 w-full shrink-0 overflow-hidden rounded-2xl bg-[#f5f4f8] sm:h-32 sm:w-32"
                    >
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          sizes="128px"
                          className="object-contain p-3"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-[#9993a2]">
                          No image
                        </div>
                      )}
                    </Link>

                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#8b8498]">
                        {item.brand}
                      </p>
                      <Link
                        href={`/product/${item.slug}`}
                        className="mt-1 block text-base font-bold hover:text-[#6b50c9]"
                      >
                        {item.title}
                      </Link>
                      <p className="mt-2 text-xs text-[#898395]">
                        {[item.storage, item.colour, item.condition]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                      <p className="mt-3 text-lg font-bold">{money(item.price)}</p>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                      <div className="flex h-10 items-center rounded-full border border-[#e9e4ef]">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          disabled={item.quantity <= 1}
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          className="flex h-9 w-9 items-center justify-center disabled:opacity-30"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="min-w-7 text-center text-sm font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          disabled={item.quantity >= item.stock}
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          className="flex h-9 w-9 items-center justify-center disabled:opacity-30"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.variantId)}
                        className="inline-flex items-center gap-2 text-xs font-semibold text-[#9a6570] hover:text-red-600"
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <aside className="rounded-3xl border border-[#eeeaf4] bg-white p-6 lg:sticky lg:top-28">
              <h2 className="text-lg font-bold">Order summary</h2>

              <div className="mt-6 flex justify-between text-sm text-[#777184]">
                <span>Subtotal ({count} items)</span>
                <span className="font-semibold text-[#211a32]">{money(subtotal)}</span>
              </div>

              <div className="mt-4 flex justify-between text-sm text-[#777184]">
                <span>Delivery</span>
                <span>Calculated later</span>
              </div>

              <div className="mt-5 border-t border-[#eeeaf4] pt-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold">Subtotal</span>
                  <span className="text-xl font-bold">{money(subtotal)}</span>
                </div>
                <p className="mt-2 text-[11px] leading-5 text-[#9993a2]">
                  Delivery charges and final availability will be confirmed before payment.
                </p>
              </div>

              <button
                type="button"
                disabled
                className="mt-6 flex h-13 w-full cursor-not-allowed items-center justify-center gap-2 rounded-full bg-[#211832] px-5 text-sm font-bold text-white opacity-60"
              >
                Checkout coming soon
                <ArrowRight size={16} />
              </button>

              <div className="mt-5 flex items-start gap-2 rounded-xl bg-[#f7f5fb] p-3">
                <ShieldCheck size={17} className="mt-0.5 shrink-0 text-[#6b50c9]" />
                <p className="text-[11px] leading-5 text-[#777184]">
                  Your cart is saved on this device. Stock and prices must be
                  confirmed before an order is placed.
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
