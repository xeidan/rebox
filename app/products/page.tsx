import { supabase } from "@/lib/supabase";
import ProductGrid from "@/components/product/product-grid";

type Props = {
  searchParams: Promise<{ search?: string }>;
};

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
    <main className="min-h-screen bg-white px-4 py-10 sm:px-6 lg:py-14">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#6b50c9]">
            Rebox marketplace
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#17151c] sm:text-4xl">
            {query ? `Search results for "${query}"` : "Verified devices"}
          </h1>

          <p className="mt-2 text-sm text-[#777384]">
            {query
              ? `${productsWithVariants.length} matching ${
                  productsWithVariants.length === 1 ? "device" : "devices"
                } found.`
              : "Explore available devices and compare your options."}
          </p>
        </div>

        {productsWithVariants.length ? (
          <ProductGrid products={productsWithVariants} />
        ) : (
          <div className="rounded-3xl border border-dashed border-[#e5e1ed] bg-[#faf9fc] px-6 py-16 text-center">
            <h2 className="text-lg font-semibold text-[#17151c]">
              {query ? "No matching devices found" : "No products available yet"}
            </h2>

            <p className="mt-2 text-sm text-[#777384]">
              {query
                ? "Try another device name or brand."
                : "New verified listings will appear here."}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
