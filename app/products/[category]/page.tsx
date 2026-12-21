import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import ProductGrid from "@/components/product/product-grid";

type Props = {
  params: Promise<{ category: string }>;
};

export default async function CategoryPage({ params }: Props) {
  const { category: slug } = await params;

  const { data: category, error: categoryError } = await supabase
    .from("categories")
    .select("id, title, slug")
    .eq("slug", slug)
    .maybeSingle();

  if (categoryError || !category) {
    notFound();
  }

  const { data: products, error: productsError } = await supabase
    .from("products")
    .select("*")
    .eq("category_id", category.id)
    .eq("status", "active")
    .order("created_at", { ascending: false });

  if (productsError) {
    throw new Error("Unable to load products for this category.");
  }

  const productIds = (products ?? []).map((product) => product.id);
  const { data: variants, error: variantsError } = productIds.length
    ? await supabase
        .from("product_variants")
        .select("*")
        .in("product_id", productIds)
    : { data: [], error: null };

  if (variantsError) {
    throw new Error("Unable to load product options for this category.");
  }

  const productsWithVariants = (products ?? []).map((product) => ({
    ...product,
    product_variants: (variants ?? []).filter(
      (variant) => Number(variant.product_id) === Number(product.id),
    ),
  }));

  return (
    <main className="min-h-screen bg-[#f8f7fb] px-4 py-10 sm:px-6 lg:py-14">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-600">
              Rebox marketplace
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#17151c] sm:text-4xl">
              {category.title}
            </h1>
            <p className="mt-2 text-sm text-[#777384]">
              Browse available devices in this category.
            </p>
          </div>
          <p className="rounded-full border border-[#e9e5ef] bg-white px-4 py-2 text-sm text-[#625d6e]">
            {productsWithVariants.length} {productsWithVariants.length === 1 ? "device" : "devices"}
          </p>
        </div>

        {productsWithVariants.length ? (
          <ProductGrid products={productsWithVariants} />
        ) : (
          <div className="rounded-3xl border border-dashed border-[#ddd6e8] bg-white px-6 py-16 text-center">
            <h2 className="text-lg font-semibold text-[#17151c]">No devices here yet</h2>
            <p className="mt-2 text-sm text-[#777384]">Check back soon for new verified listings.</p>
          </div>
        )}
      </div>
    </main>
  );
}
