"use client";

import ProductCard from "@/components/product/product-card";
import type { Product } from "@/types/product";

export default function BestDealCard({
  product,
}: {
  product: Product;
}) {
  return <ProductCard product={product} />;
}
