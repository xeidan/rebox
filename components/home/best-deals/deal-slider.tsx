"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import BestDealCard from "./best-deal-card";
import type { Product } from "@/types/product";

export default function DealSlider({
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
          aria-label="Previous deals"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e9e5ef] bg-white text-[#514866] transition hover:bg-[#f5f2fc]"
        >
          <ChevronLeft size={18} />
        </button>

        <button
          type="button"
          onClick={() => scroll("right")}
          aria-label="Next deals"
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
            <BestDealCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
}
