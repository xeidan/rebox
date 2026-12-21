import Image from "next/image";
import Link from "next/link";
import { ShieldCheck, ArrowUpRight } from "lucide-react";
import type { Product } from "@/types/product";

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(price);
}

function conditionLabel(condition: string | null | undefined) {
  if (!condition) return null;

  return condition
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function ProductCard({
  product,
}: {
  product: Product;
}) {
  const variants = product.product_variants ?? [];

  const availableVariants = variants.filter(
    (variant) => Number(variant.stock ?? 0) > 0
  );

  const defaultVariant =
    availableVariants.find((variant) => variant.is_default) ??
    availableVariants[0] ??
    variants.find((variant) => variant.is_default) ??
    variants[0];

  if (!defaultVariant) return null;

  const image =
    defaultVariant.image ||
    product.gallery?.[0] ||
    null;

  const price = Number(defaultVariant.price ?? 0);
  const originalPrice = Number(product.original_price ?? 0);
  const condition = conditionLabel(defaultVariant.condition);

  const specifications = [
    defaultVariant.storage,
    product.ram,
    product.screen_size,
  ].filter(Boolean);

  const isAvailable = availableVariants.length > 0;

  return (
    <article className="group flex min-h-[440px] min-w-0 flex-col overflow-hidden rounded-[22px] border border-[#eeebf3] bg-white transition duration-300 hover:-translate-y-1 hover:border-[#d9cff8] hover:shadow-[0_16px_40px_rgba(37,22,76,0.10)]">
      <Link
        href={product.slug ? `/product/${product.slug}` : "/products"}
        aria-label={`View ${product.title}`}
        className="flex flex-1 flex-col"
      >
        <div className="relative m-2 shrink-0 overflow-hidden rounded-[17px] bg-[#f5f4f8]">
          <div className="relative flex h-[220px] w-full shrink-0 items-center justify-center overflow-hidden rounded-[17px] bg-[#f5f4f8] p-5 sm:p-6">
            {image ? (
              <Image
                src={image}
                alt={product.title}
                width={420}
                height={340}
                sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 25vw"
                className="max-h-full max-w-full object-contain transition duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-sm text-[#918b9d]">
                Image unavailable
              </div>
            )}
          </div>

        </div>

        <div className="flex flex-1 flex-col px-4 pb-4 pt-2 sm:px-5 sm:pb-5">
          <div className="mb-3 flex min-h-[24px] flex-wrap items-center gap-2">
            {condition && (
              <span className="rounded-md bg-[#f2effa] px-2.5 py-1 text-[10px] font-semibold text-[#65518f]">
                {condition}
              </span>
            )}

            {product.verified && (
              <span className="inline-flex items-center gap-1 rounded-md bg-[#edf7f1] px-2.5 py-1 text-[10px] font-semibold text-[#287a55]">
                <ShieldCheck size={12} />
                REBOX Verified
              </span>
            )}
          </div>

          <div className="shrink-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-[#8b8498]">
              {product.brand || "REBOX device"}
            </p>

            <h3 className="mt-1 line-clamp-2 text-[14px] font-semibold leading-5 tracking-[-0.025em] text-[#191621] sm:text-[15px]">
              {product.title}
            </h3>
          </div>

          {specifications.length > 0 && (
            <p className="mt-2 line-clamp-2 shrink-0 text-xs leading-5 text-[#817b8d]">
              {specifications.join(" · ")}
            </p>
          )}

          <div className="mt-auto border-t border-[#f0edf4] pt-3">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] font-medium text-[#8b8498]">
                  {isAvailable ? "Available from" : "Listed price"}
                </p>
                <p className="mt-1 text-[17px] font-bold tracking-[-0.04em] text-[#211a32] sm:text-[19px]">
                  {formatPrice(price)}
                </p>
                {originalPrice > price && price > 0 && (
                  <p className="mt-0.5 text-xs text-[#9993a2] line-through">
                    {formatPrice(originalPrice)}
                  </p>
                )}
              </div>

              <span className="mb-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e7e0f5] text-[#6b50c9] transition group-hover:border-[#6b50c9] group-hover:bg-[#6b50c9] group-hover:text-white">
                <ArrowUpRight size={17} />
              </span>
            </div>

            {!isAvailable && (
              <p className="mt-2 text-[11px] font-medium text-[#a16b38]">
                Currently out of stock
              </p>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
