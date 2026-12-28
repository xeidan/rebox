import Link from "next/link";
import { ArrowRight, Search, ShieldCheck, Sparkles } from "lucide-react";
import { supabase } from "@/lib/supabase";
import ProductGrid from "@/components/product/product-grid";

type Props = {
  searchParams: Promise<{ search?: string }>;
};

const CATEGORIES = [
  { label: "All devices", href: "/products" },
  { label: "Smartphones", href: "/products/smartphones" },
  { label: "Laptops", href: "/products/laptops" },
  { label: "Tablets", href: "/products/tablets" },
  { label: "Gaming", href: "/products/gaming" },
  { label: "Audio", href: "/products/audio" },
];

export default async function ProductsPage({ searchParams }: Props) {
  const { search } = await searchParams;
  const query = search?.trim().slice(0, 100) ?? "";

  let productQuery = supabase
    .from("products")
    .select("*")
    .eq("status", "active")
    .order("created_at", { ascending: false });

  if (query) {
    const escaped = query.replace(/[\\%_]/g, "\\$&");
    productQuery = productQuery.or(
      `title.ilike.%${escaped}%,brand.ilike.%${escaped}%`,
    );
  }

  const { data: products, error: productsError } = await productQuery;

  if (productsError) {
    throw new Error("Unable to load marketplace products.");
  }

  const productIds = (products ?? []).map((product) => product.id);

  const { data: variants, error: variantsError } = productIds.length
    ? await supabase
        .from("product_variants")
        .select("*")
        .in("product_id", productIds)
    : { data: [], error: null };

  if (variantsError) {
    throw new Error("Unable to load product options.");
  }

  const productsWithVariants = (products ?? []).map((product) => ({
    ...product,
    product_variants: (variants ?? []).filter(
      (variant) => Number(variant.product_id) === Number(product.id),
    ),
  }));

  return (
    <main className="min-h-screen bg-[#f8f7fb] px-4 py-10 text-[#211832] sm:px-6 lg:px-8 lg:py-14">
      <div className="mx-auto max-w-7xl">
        {/* Header Card */}
        <div className="mb-8 rounded-[2rem] border border-[#e8e3f3] bg-white p-6 shadow-[0_18px_50px_-32px_rgba(33,24,50,0.16)] sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f3f0ff] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#6b50c9]">
                <Sparkles className="h-3 w-3" />
                Rebox marketplace
              </span>

              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#211832] sm:text-4xl">
                {query ? `Results for "${query}"` : "Verified devices"}
              </h1>

              <p className="mt-1.5 text-sm text-[#646170]">
                {query
                  ? `${productsWithVariants.length} matching ${
                      productsWithVariants.length === 1 ? "device" : "devices"
                    } found.`
                  : `${productsWithVariants.length} inspected ${
                      productsWithVariants.length === 1 ? "device" : "devices"
                    } ready to ship.`}
              </p>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-[#ebe7f4] bg-[#faf9fd] px-4 py-2 text-xs font-semibold text-[#211832]">
              <ShieldCheck className="h-4 w-4 text-[#6b50c9]" />
              Backed by Rebox Verify
            </div>
          </div>

          {/* Quick Category Pills */}
          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-[#f1eef6] pt-5">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.label}
                href={cat.href}
                className="rounded-full border border-[#ebe7f4] bg-[#faf9fd] px-4 py-1.5 text-xs font-semibold text-[#646170] transition hover:border-[#6b50c9]/40 hover:bg-[#f3f0ff] hover:text-[#6b50c9]"
              >
                {cat.label}
              </Link>
            ))}
            {query && (
              <Link
                href="/products"
                className="ml-auto text-xs font-bold text-[#6b50c9] underline underline-offset-4 hover:text-[#5a40b5]"
              >
                Clear search
              </Link>
            )}
          </div>
        </div>

        {/* Grid or Empty State */}
        {productsWithVariants.length ? (
          <ProductGrid products={productsWithVariants} />
        ) : (
          <div className="rounded-[2rem] border border-dashed border-[#ded8ec] bg-white px-6 py-20 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f3f0ff] text-[#6b50c9]">
              <Search className="h-7 w-7" />
            </div>
            <h2 className="mt-5 text-xl font-extrabold text-[#211832]">
              {query ? "No matching devices found" : "No products available yet"}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#646170]">
              {query
                ? "Try searching for another brand or model name, or browse all verified devices."
                : "New verified listings will appear here as soon as they are inspected."}
            </p>
            {query && (
              <Link
                href="/products"
                className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-[#6b50c9] px-6 text-xs font-bold text-white shadow-sm transition hover:bg-[#5a40b5]"
              >
                View all devices <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
