"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  BatteryCharging,
  Check,
  ChevronDown,
  ChevronRight,
  Minus,
  PackageCheck,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Star,
  Truck,
  Plus,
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

const COLOUR_FALLBACKS: Record<string, string> = {
  "sierra blue": "#9BB5CE",
  "pacific blue": "#2E4759",
  graphite: "#4C4A46",
  gold: "#F4E8CE",
  silver: "#E3E4E5",
  "space gray": "#535150",
  "space grey": "#535150",
  "space black": "#252424",
  midnight: "#232A31",
  starlight: "#F0E5D3",
  "alpine green": "#4E5851",
  "deep purple": "#594F63",
  "natural titanium": "#BEB8AE",
  "blue titanium": "#3D4B5C",
  "black titanium": "#2D2D2F",
  "white titanium": "#F2F1EC",
  black: "#17151c",
  white: "#f5f5f7",
  blue: "#3b82f6",
  green: "#22c55e",
  purple: "#7c3aed",
  red: "#ef4444",
};

const CONDITION_DESCRIPTIONS: Record<string, string> = {
  excellent: "Looks like new — virtually flawless screen & body.",
  "very good": "Light signs of wear invisible from arm's length.",
  good: "Visible micro-scratches, 100% functionally verified.",
  fair: "Noticeable cosmetic wear, priced for maximum value.",
};

function getSwatchColor(colour?: string | null, hex?: string | null): string {
  if (hex && /^#([0-9A-F]{3}){1,2}$/i.test(hex)) return hex;
  if (!colour) return "#6b50c9";
  return COLOUR_FALLBACKS[colour.toLowerCase().trim()] ?? "#6b50c9";
}

export default function ProductDetailClient({
  product,
  recommended = [],
}: {
  product: Product;
  recommended?: Product[];
}) {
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
  const [added, setAdded] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string>("specs");
  const { addItem } = useCart();

  const selected = variants.find((variant) => variant.id === selectedId) ?? initial;
  const inStock = Number(selected?.stock ?? 0) > 0;
  const stock = Number(selected?.stock ?? 0);
  const price = Number(selected?.price ?? 0);
  const originalPrice = Number(product.original_price ?? 0);
  const savings = originalPrice > price && price > 0 ? originalPrice - price : 0;

  const images = unique([
    selected?.image,
    ...(product.gallery ?? []),
    ...variants.map((variant) => variant.image),
  ]);

  const storages = unique(variants.map((v) => v.storage));
  const colours = unique(variants.map((v) => v.colour));
  const conditions = unique(variants.map((v) => v.condition));

  const batteryHealth = selected?.battery_health;
  const inspectionScore = selected?.inspection_score;
  const activeSwatch = getSwatchColor(selected?.colour, selected?.colour_hex);

  const dynamicSpecs = [
    { key: "Brand", value: product.brand ? label(product.brand) : null },
    { key: "Processor", value: product.processor },
    { key: "RAM", value: product.ram },
    { key: "Screen Size", value: product.screen_size },
    { key: "Operating System", value: product.operating_system },
    { key: "Storage", value: selected?.storage },
    { key: "Colour", value: selected?.colour ? label(selected.colour) : null },
    { key: "Condition", value: selected?.condition ? label(selected.condition) : null },
    { key: "Battery Health", value: batteryHealth ? `${batteryHealth}%` : null },
    { key: "Inspection Score", value: inspectionScore ? `${inspectionScore}/100` : null },
    {
      key: "Warranty",
      value: product.warranty_months ? `${product.warranty_months} months` : "Rebox Buyer Protection",
    },
  ].filter((row): row is { key: string; value: string } => Boolean(row.value));

  const selectBy = (patch: Partial<{ storage: string; colour: string; condition: string }>) => {
    const nextStorage = patch.storage ?? selected?.storage;
    const nextColour = patch.colour ?? selected?.colour;
    const nextCondition = patch.condition ?? selected?.condition;

    const exact = variants.find(
      (v) =>
        (!nextStorage || v.storage === nextStorage) &&
        (!nextColour || v.colour === nextColour) &&
        (!nextCondition || v.condition === nextCondition)
    );
    const fallback =
      exact ??
      variants.find(
        (v) =>
          (patch.storage && v.storage === patch.storage) ||
          (patch.colour && v.colour === patch.colour) ||
          (patch.condition && v.condition === patch.condition)
      );

    if (fallback) {
      setSelectedId(fallback.id);
      setActiveImage(0);
      setQuantity(1);
    }
  };

  const handleAddToCart = () => {
    if (!selected || !inStock) return;
    addItem({
      productId: product.id,
      variantId: selected.id,
      slug: product.slug,
      brand: product.brand ?? "",
      name: product.title,
      title: product.title,
      image: selected.image ?? images[0] ?? "",
      price,
      quantity,
      stock,
      storage: selected.storage ?? undefined,
      colour: selected.colour ?? undefined,
      condition: selected.condition ?? undefined,
    } as Parameters<typeof addItem>[0]);

    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const currentImage = images[activeImage] ?? images[0];
  const activeConditionDesc = selected?.condition
    ? CONDITION_DESCRIPTIONS[selected.condition.toLowerCase().trim()]
    : undefined;

  return (
    <div className="rebox-container py-6 pb-28 sm:py-10 lg:pb-16">
      {/* Breadcrumb */}
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs font-medium text-[#646170] sm:mb-8">
        <Link href="/" className="transition hover:text-[#6b50c9]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5 opacity-60" />
        <Link href="/shop" className="transition hover:text-[#6b50c9]">
          Marketplace
        </Link>
        <ChevronRight className="h-3.5 w-3.5 opacity-60" />
        <span className="font-semibold text-[#211832]">{product.title}</span>
      </nav>

      {/* Main Split Layout */}
      <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
        {/* LEFT: Sticky Electric Image Showcase */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="lg:sticky lg:top-24 lg:col-span-6"
        >
          <div className="group relative overflow-hidden rounded-3xl border border-[#ecebf0] bg-gradient-to-br from-white via-[#f8f7fb] to-[#efeafd] p-5 shadow-[0_24px_70px_-30px_rgba(33,24,50,0.22)] sm:p-8">
            <div className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-[#6b50c9]/15 blur-3xl transition-opacity duration-500 group-hover:opacity-90" />

            <div className="relative z-10 mb-4 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6b50c9]/20 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-[#211832] shadow-sm backdrop-blur">
                <ShieldCheck className="h-3.5 w-3.5 text-[#6b50c9]" />
                {product.verified === false ? "Quality Checked" : "REBOX Verified"}
              </span>

              {batteryHealth && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  <BatteryCharging className="h-3.5 w-3.5" />
                  {batteryHealth}% Battery
                </span>
              )}
            </div>

            <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-white p-6">
              {currentImage ? (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentImage}
                    initial={{ opacity: 0.5, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="relative h-full w-full"
                  >
                    <Image
                      src={currentImage}
                      alt={product.title}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-contain transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </motion.div>
                </AnimatePresence>
              ) : (
                <div className="text-sm text-[#646170]">No image available</div>
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-4 flex gap-3 overflow-x-auto pb-1 no-scrollbar">
                {images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border bg-white p-1.5 transition ${
                      idx === activeImage
                        ? "border-[#6b50c9] ring-2 ring-[#6b50c9]/25"
                        : "border-[#ecebf0] hover:border-[#6b50c9]/50"
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${product.title} view ${idx + 1}`}
                      fill
                      sizes="64px"
                      className="object-contain p-1"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* RIGHT: Dynamic Configurator */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col gap-6 lg:col-span-6"
        >
          <div>
            {product.brand && <p className="rebox-eyebrow">{label(product.brand)}</p>}
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#211832] sm:text-4xl">
              {product.title}
            </h1>
            {product.rating && (
              <div className="mt-2 flex items-center gap-2 text-xs text-[#646170]">
                <span className="inline-flex items-center gap-0.5 text-amber-400">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  <span className="ml-1 font-bold text-[#211832]">{product.rating}</span>
                </span>
                {product.review_count ? <span>({product.review_count} verified reviews)</span> : null}
              </div>
            )}
            {product.description && (
              <p className="mt-3 text-sm leading-relaxed text-[#646170]">
                {product.description}
              </p>
            )}
          </div>

          {/* Price Card */}
          <div className="rounded-2xl border border-[#ecebf0] bg-white p-5 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-[#646170]">Price</p>
            <div className="mt-1 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-extrabold tracking-tight text-[#211832] sm:text-4xl">
                {formatPrice(price)}
              </span>
              {savings > 0 && (
                <>
                  <span className="text-sm text-[#646170] line-through">
                    {formatPrice(originalPrice)}
                  </span>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                    Save {formatPrice(savings)}
                  </span>
                </>
              )}
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  inStock ? "bg-[#6b50c9]/10 text-[#6b50c9]" : "bg-rose-50 text-rose-700"
                }`}
              >
                {inStock ? `${stock} available` : "Out of stock"}
              </span>
            </div>
          </div>

          {/* Dynamic Storage Pills */}
          {storages.length > 0 && (
            <div>
              <div className="mb-2.5 flex items-center gap-2 text-sm">
                <span className="font-bold text-[#211832]">Storage</span>
                <span className="text-[#646170]">{selected?.storage}</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {storages.map((storage) => (
                  <button
                    key={storage}
                    type="button"
                    onClick={() => selectBy({ storage })}
                    className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
                      selected?.storage === storage
                        ? "border-[#6b50c9] bg-[#6b50c9]/10 text-[#6b50c9] ring-2 ring-[#6b50c9]/20"
                        : "border-[#ecebf0] bg-white text-[#211832] hover:border-[#6b50c9]/50"
                    }`}
                  >
                    {storage}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Dynamic Colour Swatches */}
          {colours.length > 0 && (
            <div>
              <div className="mb-2.5 flex items-center gap-2 text-sm">
                <span className="font-bold text-[#211832]">Colour</span>
                <span className="text-[#646170]">{label(selected?.colour)}</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {colours.map((colour) => {
                  const matchVar = variants.find((v) => v.colour === colour);
                  const swatch = getSwatchColor(colour, matchVar?.colour_hex);
                  return (
                    <button
                      key={colour}
                      type="button"
                      onClick={() => selectBy({ colour })}
                      className={`inline-flex items-center gap-2.5 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-all duration-200 ${
                        selected?.colour === colour
                          ? "border-[#6b50c9] bg-[#6b50c9]/10 text-[#6b50c9] ring-2 ring-[#6b50c9]/20"
                          : "border-[#ecebf0] bg-white text-[#211832] hover:border-[#6b50c9]/50"
                      }`}
                    >
                      <span
                        className="h-4 w-4 rounded-full border border-black/15 shadow-inner"
                        style={{ backgroundColor: swatch }}
                      />
                      {label(colour)}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Dynamic Condition Selector */}
          {conditions.length > 0 && (
            <div>
              <div className="mb-2.5 flex items-center gap-2 text-sm">
                <span className="font-bold text-[#211832]">Condition</span>
                <span className="text-[#646170]">{label(selected?.condition)}</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {conditions.map((condition) => (
                  <button
                    key={condition}
                    type="button"
                    onClick={() => selectBy({ condition })}
                    className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
                      selected?.condition === condition
                        ? "border-[#6b50c9] bg-[#6b50c9]/10 text-[#6b50c9] ring-2 ring-[#6b50c9]/20"
                        : "border-[#ecebf0] bg-white text-[#211832] hover:border-[#6b50c9]/50"
                    }`}
                  >
                    {label(condition)}
                  </button>
                ))}
              </div>
              {activeConditionDesc && (
                <p className="mt-2 text-xs text-[#646170]">{activeConditionDesc}</p>
              )}
            </div>
          )}

          {/* Selected Device Summary + Trust Pills */}
          <div className="rounded-2xl border border-[#ecebf0] bg-white p-4 shadow-sm">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#f8f7fb] text-[#6b50c9]">
                <PackageCheck className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold text-[#211832]">Your selected device</p>
                <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#646170]">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full border border-black/15"
                    style={{ backgroundColor: activeSwatch }}
                  />
                  {[selected?.storage, label(selected?.colour), label(selected?.condition)]
                    .filter(Boolean)
                    .join(" · ") || product.title}
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#ecebf0] pt-3 text-[11px] font-medium text-[#646170]">
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#6b50c9]" />
                <span>{inspectionScore ? `${inspectionScore}/100 check` : "70-pt check"}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                <span>{product.warranty_months ? `${product.warranty_months}mo warranty` : "Warranty"}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 text-sky-600" />
                <span>Fast delivery</span>
              </div>
            </div>
          </div>

          {/* Quantity & Total */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="inline-flex items-center rounded-xl border border-[#ecebf0] bg-white p-1 shadow-sm">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-[#211832] transition hover:bg-[#f8f7fb] disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-sm font-bold text-[#211832]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(stock || 1, q + 1))}
                  disabled={quantity >= stock}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-[#211832] transition hover:bg-[#f8f7fb] disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <span className="text-sm text-[#646170]">
                Total:{" "}
                <strong className="font-extrabold text-[#211832]">
                  {formatPrice(price * quantity)}
                </strong>
              </span>
            </div>
            <span className="text-xs font-medium text-[#646170]">
              {inStock ? `${stock} in stock` : "Out of stock"}
            </span>
          </div>

          {/* Main Add to Cart CTA */}
          <motion.button
            type="button"
            onClick={handleAddToCart}
            disabled={!inStock}
            whileTap={{ scale: 0.985 }}
            className={`inline-flex h-14 w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold text-white shadow-[0_14px_32px_-10px_rgba(107,80,201,0.55)] transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${
              added ? "bg-emerald-600" : "bg-[#6b50c9] hover:bg-[#5a40b5]"
            }`}
          >
            <AnimatePresence mode="wait">
              {added ? (
                <motion.span
                  key="added"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="inline-flex items-center gap-2"
                >
                  <Check className="h-4 w-4" /> Added to cart
                </motion.span>
              ) : (
                <motion.span
                  key="add"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="inline-flex items-center gap-2"
                >
                  <ShoppingCart className="h-4 w-4" /> Add to cart
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>

          {/* Dynamic Specs & Box Accordion */}
          <div className="divide-y divide-[#ecebf0] overflow-hidden rounded-2xl border border-[#ecebf0] bg-white">
            {[
              {
                id: "specs",
                title: "Technical Specifications",
                content: (
                  <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {dynamicSpecs.map((spec) => (
                      <div
                        key={spec.key}
                        className="flex items-center justify-between rounded-xl bg-[#f8f7fb] px-3.5 py-2.5 text-xs"
                      >
                        <dt className="font-medium text-[#646170]">{spec.key}</dt>
                        <dd className="font-bold text-[#211832]">{spec.value}</dd>
                      </div>
                    ))}
                  </dl>
                ),
              },
              {
                id: "box",
                title: "What's in the box & Warranty",
                content: (
                  <ul className="space-y-2 text-xs leading-relaxed text-[#646170]">
                    <li>• {product.title} ({[selected?.storage, label(selected?.colour)].filter(Boolean).join(" · ") || "Verified unit"})</li>
                    <li>• Compatible charging cable & protective packaging</li>
                    <li>• Digital Rebox Verify inspection summary</li>
                    <li>
                      • Backed by {product.warranty_months ? `${product.warranty_months}-month` : "Rebox"} warranty & buyer protection
                    </li>
                  </ul>
                ),
              },
            ].map((section) => {
              const isOpen = openAccordion === section.id;
              return (
                <div key={section.id}>
                  <button
                    type="button"
                    onClick={() => setOpenAccordion(isOpen ? "" : section.id)}
                    className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-bold text-[#211832]"
                  >
                    <span>{section.title}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#6b50c9] transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5">{section.content}</div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          <Link
            href="/shop"
            className="inline-flex items-center justify-center gap-2 text-xs font-semibold text-[#646170] transition hover:text-[#6b50c9]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to marketplace
          </Link>
        </motion.div>
      </div>

      {/* Complete Your Setup / Recommended Pairings */}
      {recommended.length > 0 && (
        <section className="mt-20 border-t border-[#ecebf0] pt-14">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="rebox-eyebrow">Complete Your Setup</p>
              <h2 className="rebox-heading mt-2">Goes great with</h2>
            </div>
            <Link
              href="/shop"
              className="text-xs font-bold text-[#6b50c9] transition hover:underline"
            >
              View all →
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {recommended.map((item) => {
              const firstVar =
                item.product_variants.find((v) => v.is_default) ?? item.product_variants[0];
              const itemImg = firstVar?.image ?? item.gallery?.[0] ?? "";
              return (
                <Link
                  key={item.id}
                  href={`/product/${item.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#ecebf0] bg-white p-4 transition duration-200 hover:-translate-y-1 hover:border-[#6b50c9]/40 hover:shadow-[0_20px_45px_-25px_rgba(107,80,201,0.35)]"
                >
                  <div className="relative aspect-square overflow-hidden rounded-xl bg-[#f8f7fb] p-4">
                    {itemImg ? (
                      <Image
                        src={itemImg}
                        alt={item.title}
                        fill
                        sizes="(max-width: 1024px) 50vw, 25vw"
                        className="object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : null}
                  </div>
                  <div className="mt-3 flex flex-1 flex-col justify-between">
                    <div>
                      {item.brand && (
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#6b50c9]">
                          {label(item.brand)}
                        </p>
                      )}
                      <h3 className="mt-0.5 line-clamp-1 text-sm font-bold text-[#211832]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-2 text-sm font-extrabold text-[#211832]">
                      {formatPrice(Number(firstVar?.price ?? 0))}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Sticky Mobile Bottom Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t border-[#ecebf0] bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div>
          <p className="text-[11px] font-medium text-[#646170]">Total</p>
          <p className="text-lg font-extrabold text-[#211832]">
            {formatPrice(price * quantity)}
          </p>
        </div>
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={!inStock}
          className={`inline-flex h-12 max-w-[200px] flex-1 items-center justify-center gap-2 rounded-xl text-sm font-bold text-white transition disabled:opacity-50 ${
            added ? "bg-emerald-600" : "bg-[#6b50c9]"
          }`}
        >
          {added ? <Check className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
          {added ? "Added" : "Add to cart"}
        </button>
      </div>
    </div>
  );
}
