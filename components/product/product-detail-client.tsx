"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  PackageCheck,
} from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import type { Product } from "@/types/product";

function formatPrice(value: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

function label(value: string | null | undefined) {
  if (!value) return "";
  return value.replace(/[_-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function unique(values: (string | null | undefined)[]) {
  return [...new Set(values.filter((value): value is string => Boolean(value)))];
}

export default function ProductDetailClient({ product }: { product: Product }) {
  const variants = product.product_variants ?? [];
  const available = variants.filter((variant) => Number(variant.stock ?? 0) > 0);

  const initial =
    available.find((variant) => variant.is_default) ??
    available[0] ??
    variants.find((variant) => variant.is_default) ??
    variants[0];

  const [selectedId, setSelectedId] = useState<number | undefined>(initial?.id);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [cartMessage, setCartMessage] = useState("");
  const { addItem } = useCart();

  const selected = variants.find((variant) => variant.id === selectedId) ?? initial;
  const inStock = Number(selected?.stock ?? 0) > 0;
  const stock = Number(selected?.stock ?? 0);
  const price = Number(selected?.price ?? 0);

  const images = unique([
    selected?.image,
    ...(product.gallery ?? []),
    ...variants.map((variant) => variant.image),
  ]);

  const storageOptions = unique(available.map((variant) => variant.storage));
  const colourOptions = unique(available.map((variant) => variant.colour));
  const conditionOptions = unique(available.map((variant) => variant.condition));

  function matchingVariant(
    key: "storage" | "colour" | "condition",
    value: string,
  ) {
    if (!selected) return undefined;

    const compatible = available.filter((variant) => {
      if (variant[key] !== value) return false;

      return (
        (key === "storage" || variant.storage === selected.storage) &&
        (key === "colour" || variant.colour === selected.colour) &&
        (key === "condition" || variant.condition === selected.condition)
      );
    });

    return compatible[0];
  }

  function canSelect(
    key: "storage" | "colour" | "condition",
    value: string,
  ) {
    if (!selected) return false;

    return available.some((variant) => {
      if (variant[key] !== value) return false;

      return (
        (key === "storage" || variant.storage === selected.storage) &&
        (key === "colour" || variant.colour === selected.colour) &&
        (key === "condition" || variant.condition === selected.condition)
      );
    });
  }

  function selectOption(
    key: "storage" | "colour" | "condition",
    value: string,
  ) {
    const matching = matchingVariant(key, value);
    if (!matching) return;

    setSelectedId(matching.id);
    setActiveImage(0);
    setQuantity(1);
    setCartMessage("");
  }

  function addToCart() {
    if (!selected || !inStock || !price || quantity > stock) return;

    const accepted = addItem(
      {
        variantId: Number(selected.id),
        productId: Number(product.id),
        slug: product.slug,
        title: product.title,
        brand: product.brand ?? "",
        image: selected.image ?? product.gallery?.[0] ?? null,
        storage: selected.storage,
        colour: selected.colour,
        condition: selected.condition,
        price,
        stock,
      },
      quantity,
    );

    setCartMessage(
      accepted
        ? `${quantity} ${quantity === 1 ? "item" : "items"} added to your cart.`
        : "The cart quantity exceeds the available stock.",
    );
  }

  const specifications = [
    ["Brand", product.brand],
    ["Processor", product.processor],
    ["RAM", product.ram],
    ["Screen size", product.screen_size],
    ["Operating system", product.operating_system],
    ["Storage", selected?.storage],
    [
      "Battery health",
      selected?.battery_health != null
        ? `${selected.battery_health}%`
        : null,
    ],
    ["Condition", label(selected?.condition)],
  ].filter((item) => item[1]);

  function renderOptions(
    heading: string,
    key: "storage" | "colour" | "condition",
    options: string[],
  ) {
    if (!options.length) return null;

    return (
      <fieldset className="mt-6">
        <legend className="mb-3 text-sm font-semibold text-[#211a32]">
          {heading}
          <span className="ml-2 font-normal text-[#777181]">
            {label(selected?.[key])}
          </span>
        </legend>

        <div className="flex flex-wrap gap-2">
          {options.map((value) => {
            const active = selected?.[key] === value;
            const enabled = canSelect(key, value);

            return (
              <button
                key={value}
                type="button"
                disabled={!enabled}
                onClick={() => selectOption(key, value)}
                aria-pressed={active}
                className={`min-h-10 rounded-xl border px-4 py-2 text-sm font-medium transition ${
                  active
                    ? "border-[#6b50c9] bg-[#f3efff] text-[#5b43b0] ring-2 ring-[#6b50c9]/10"
                    : enabled
                      ? "border-[#e8e3ef] bg-white text-[#514b5e] hover:border-[#b7a9e3]"
                      : "cursor-not-allowed border-[#eeeaf2] bg-[#f7f6f8] text-[#b8b3bf] line-through"
                }`}
              >
                {label(value)}
              </button>
            );
          })}
        </div>
      </fieldset>
    );
  }

  return (
    <main className="min-h-screen bg-[#fcfbff] text-[#211a32]">
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-5 sm:px-6 lg:px-8">
        <nav className="mb-5 flex flex-wrap items-center gap-2 text-xs text-[#8b8498]">
          <Link href="/" className="hover:text-[#6b50c9]">Home</Link>
          <ChevronRight size={13} />
          <Link href="/products" className="hover:text-[#6b50c9]">Marketplace</Link>
          <ChevronRight size={13} />
          <span className="font-medium text-[#393147]">{product.title}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-start lg:gap-12">
          <section className="min-w-0">
            <div className="relative aspect-square max-h-[650px] overflow-hidden rounded-[28px] border border-[#eeebf3] bg-[#f5f4f8]">
              {images[activeImage] ? (
                <Image
                  src={images[activeImage]}
                  alt={`${product.title} product image`}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  className="object-contain p-7 sm:p-10"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-[#918b9d]">
                  Product image unavailable
                </div>
              )}

              {product.verified && (
                <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-[#d8eadf] bg-white px-3 py-2 text-xs font-semibold text-[#287a55] shadow-sm">
                  <ShieldCheck size={15} />
                  REBOX Verified
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
                {images.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    aria-label={`View product image ${index + 1}`}
                    aria-pressed={activeImage === index}
                    className={`relative h-[76px] w-[76px] shrink-0 overflow-hidden rounded-xl border bg-[#f5f4f8] ${
                      activeImage === index
                        ? "border-[#6b50c9] ring-2 ring-[#6b50c9]/15"
                        : "border-[#eeebf3]"
                    }`}
                  >
                    <Image
                      src={image}
                      alt=""
                      fill
                      sizes="76px"
                      className="object-contain p-2"
                    />
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6b50c9]">
              {product.brand || "REBOX device"}
            </p>

            <h1 className="mt-2 text-3xl font-semibold leading-tight tracking-[-0.045em] text-[#211a32] sm:text-[38px]">
              {product.title}
            </h1>

            <div className="mt-5 border-y border-[#ebe7f1] py-5">
              <p className="text-xs text-[#8b8498]">
                {inStock ? "Price" : "Last listed price"}
              </p>
              <p className="mt-1 text-3xl font-bold tracking-tight text-[#211a32] sm:text-4xl">
                {formatPrice(price)}
              </p>
              {Number(product.original_price ?? 0) > price && price > 0 && (
                <p className="mt-1 text-sm text-[#9993a2] line-through">
                  {formatPrice(Number(product.original_price))}
                </p>
              )}
              <p
                className={`mt-2 text-xs font-semibold ${
                  inStock ? "text-[#287a55]" : "text-[#a16b38]"
                }`}
              >
                {inStock ? `${stock} available` : "Currently out of stock"}
              </p>
            </div>

            {renderOptions("Storage", "storage", storageOptions)}
            {renderOptions("Colour", "colour", colourOptions)}
            {renderOptions("Condition", "condition", conditionOptions)}

            <div className="mt-7 rounded-2xl border border-[#ebe7f1] bg-white p-4">
              <div className="flex items-start gap-3">
                <PackageCheck className="mt-0.5 shrink-0 text-[#6b50c9]" size={20} />
                <div>
                  <p className="text-sm font-semibold">Your selected device</p>
                  <p className="mt-1 text-xs leading-5 text-[#898395]">
                    {[
                      selected?.storage,
                      selected?.colour,
                      label(selected?.condition),
                    ].filter(Boolean).join(" · ") || "Standard configuration"}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between">
                <label className="text-sm font-semibold" htmlFor="product-quantity">
                  Quantity
                </label>
                <span className="text-xs text-[#8b8498]">
                  {inStock ? `${stock} in stock` : "Unavailable"}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="inline-flex h-12 items-center rounded-xl border border-[#e8e3ef] bg-white">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={!inStock || quantity <= 1}
                    onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                    className="grid h-11 w-11 place-items-center text-[#514b5e] disabled:opacity-30"
                  >
                    <Minus size={16} />
                  </button>
                  <span id="product-quantity" className="w-8 text-center text-sm font-semibold">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={!inStock || quantity >= stock}
                    onClick={() => setQuantity((current) => Math.min(stock, current + 1))}
                    className="grid h-11 w-11 place-items-center text-[#514b5e] disabled:opacity-30"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <p className="text-xs text-[#8b8498]">
                  Total: <strong className="text-sm text-[#211a32]">{formatPrice(price * quantity)}</strong>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={addToCart}
              disabled={!inStock || price <= 0}
              className="mt-5 flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[#6b50c9] px-6 text-sm font-semibold text-white transition hover:bg-[#5940b3] disabled:cursor-not-allowed disabled:bg-[#b9b0d2]"
            >
              <ShoppingCart size={18} />
              {inStock ? "Add to cart" : "Out of stock"}
            </button>

            {cartMessage && (
              <p
                role="status"
                className={`mt-3 flex items-center gap-2 text-sm ${
                  cartMessage.includes("added") ? "text-[#287a55]" : "text-[#a16b38]"
                }`}
              >
                {cartMessage.includes("added") && <Check size={16} />}
                {cartMessage}
                {cartMessage.includes("added") && (
                  <Link href="/cart" className="font-semibold underline">
                    View cart
                  </Link>
                )}
              </p>
            )}

            <div className="mt-5 flex items-start gap-3 rounded-2xl bg-[#f3f0fa] p-4">
              <ShieldCheck className="mt-0.5 shrink-0 text-[#6b50c9]" size={19} />
              <p className="text-xs leading-5 text-[#625a70]">
                Product details and available options are based on the listing.
                Review the selected configuration before adding it to your cart.
              </p>
            </div>

            <Link
              href="/products"
              className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#6b50c9] hover:text-[#4f399e]"
            >
              <ArrowLeft size={16} />
              Continue shopping
            </Link>
          </section>
        </div>

        <section className="mt-10 rounded-[24px] border border-[#eeebf3] bg-white p-5 sm:p-7">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#6b50c9]">
                Product details
              </p>
              <h2 className="mt-1 text-xl font-semibold text-[#211a32]">
                Specifications
              </h2>
            </div>
          </div>

          {product.description && (
            <p className="mt-4 max-w-3xl whitespace-pre-line text-sm leading-7 text-[#6e6879]">
              {product.description}
            </p>
          )}

          {specifications.length > 0 && (
            <dl className="mt-6 grid gap-x-8 sm:grid-cols-2">
              {specifications.map(([name, value]) => (
                <div
                  key={name}
                  className="flex items-center justify-between gap-4 border-b border-[#f0edf4] py-3"
                >
                  <dt className="text-sm text-[#898395]">{name}</dt>
                  <dd className="text-right text-sm font-medium text-[#393147]">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      </div>
    </main>
  );
}
