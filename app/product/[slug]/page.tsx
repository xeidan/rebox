import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetailClient from "@/components/product/product-detail-client";
import { supabase } from "@/lib/supabase";
import type { Product, ProductVariant } from "@/types/product";

type Props = {
  params: Promise<{ slug: string }>;
};

async function getProduct(slug: string): Promise<Product | null> {
  const { data: product, error } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .eq("status", "active")
    .maybeSingle();

  if (error) {
    console.error("Product lookup failed:", error.message);
    throw new Error("Unable to load this product.");
  }

  if (!product) return null;

  const { data: variants, error: variantsError } = await supabase
    .from("product_variants")
    .select("*")
    .eq("product_id", product.id)
    .order("id", { ascending: true });

  if (variantsError) {
    console.error("Product variants lookup failed:", variantsError.message);
    throw new Error("Unable to load product options.");
  }

  return {
    ...product,
    product_variants: (variants ?? []) as ProductVariant[],
  } as Product;
}

async function getRecommendedProducts(excludeId: number): Promise<Product[]> {
  const { data: products, error } = await supabase
    .from("products")
    .select("*")
    .eq("status", "active")
    .neq("id", excludeId)
    .limit(4);

  if (error || !products?.length) return [];

  const productIds = products.map((p) => p.id);
  const { data: variants } = await supabase
    .from("product_variants")
    .select("*")
    .in("product_id", productIds);

  const variantsByProduct = new Map<number, ProductVariant[]>();
  for (const v of (variants ?? []) as ProductVariant[]) {
    const list = variantsByProduct.get(v.product_id) ?? [];
    list.push(v);
    variantsByProduct.set(v.product_id, list);
  }

  return products
    .map((p) => ({
      ...p,
      product_variants: variantsByProduct.get(p.id) ?? [],
    }))
    .filter((p) => p.product_variants.length > 0) as Product[];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);

  return {
    title: product ? `${product.title} | REBOX` : "Product not found | REBOX", description: product?.description || `View ${product?.title ?? "this product"} on REBOX.`,
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product || !product.product_variants?.length) notFound();

  const recommended = await getRecommendedProducts(product.id);

  return <ProductDetailClient product={product} recommended={recommended} />;
}
