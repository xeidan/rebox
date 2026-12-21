"use client";

import { useMemo, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import ProductCard from "./product-card";
import type { Product } from "@/types/product";

type ProductGridProps = {
  products: Product[];
};

export default function ProductGrid({
  products,
}: ProductGridProps) {
  const [sort, setSort] = useState("newest");

  const sortedProducts = useMemo(() => {
    const items = [...products];

    if (sort === "price-low") {
      return items.sort((a, b) => {
        const priceA = Math.min(
          ...(a.product_variants ?? []).map((variant) =>
            Number(variant.price ?? Infinity)
          )
        );
        const priceB = Math.min(
          ...(b.product_variants ?? []).map((variant) =>
            Number(variant.price ?? Infinity)
          )
        );
        return priceA - priceB;
      });
    }

    if (sort === "price-high") {
      return items.sort((a, b) => {
        const priceA = Math.min(
          ...(a.product_variants ?? []).map((variant) =>
            Number(variant.price ?? Infinity)
          )
        );
        const priceB = Math.min(
          ...(b.product_variants ?? []).map((variant) =>
            Number(variant.price ?? Infinity)
          )
        );
        return priceB - priceA;
      });
    }

    if (sort === "name") {
      return items.sort((a, b) =>
        a.title.localeCompare(b.title)
      );
    }

    return items;
  }, [products, sort]);

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#777184]">
          <span className="font-semibold text-[#211a32]">
            {products.length}
          </span>{" "}
          {products.length === 1 ? "device" : "devices"} available
        </p>

        <label className="flex h-10 items-center gap-2 rounded-full border border-[#e9e5ef] bg-white px-3 text-sm text-[#625b70]">
          <SlidersHorizontal size={15} />
          <span className="sr-only">Sort products</span>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="max-w-[155px] bg-transparent text-sm font-medium text-[#292333] outline-none"
          >
            <option value="newest">Newest first</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </label>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
        {sortedProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
