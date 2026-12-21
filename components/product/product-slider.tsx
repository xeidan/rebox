"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ProductCard from "./product-card";
import type { Product } from "@/types/product";

export default function ProductSlider({
  products,
}: {
  products: Product[];
}) {
  const sliderRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    sliderRef.current?.scrollBy({
      left: direction === "left" ? -900 : 900,
      behavior: "smooth",
    });
  };

  return (
    <section>
      <div className="mb-5 flex justify-end gap-2">
        <button
          type="button"
          onClick={() => scroll("left")}
          aria-label="Previous products"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e9e5ef] bg-white text-[#514866] transition hover:bg-[#f5f2fc]"
        >
          <ChevronLeft size={18} />
        </button>

        <button
          type="button"
          onClick={() => scroll("right")}
          aria-label="Next products"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#6b50c9] text-white transition hover:bg-[#5940b3]"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div
        ref={sliderRef}
        className="flex gap-4 overflow-x-auto scroll-smooth pb-3 scrollbar-hide sm:gap-5"
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="w-[260px] shrink-0 sm:w-[280px] lg:w-[290px]"
          >
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
}
