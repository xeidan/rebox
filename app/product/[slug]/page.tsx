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

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);

  return {
    title: product ? `${product.title} | REBOX` : "Product not found | REBOX",
    description: product?.description || `View ${product?.title ?? "this product"} on REBOX.`,
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product || !product.product_variants?.length) notFound();

  return <ProductDetailClient product={product} />;
}
