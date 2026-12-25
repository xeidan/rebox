"use client";

import { motion } from "framer-motion";
import { Star, BadgeCheck } from "lucide-react";

const REVIEWS = [
  {
    name: "Tunde A.",
    device: "iPhone 15 Pro · 256GB",
    quote: "Arrived looking completely untouched. Battery health matched the Rebox Verify report down to the exact percentage.",
  },
  {
    name: "Chidinma O.",
    device: "MacBook Air M2",
    quote: "Fastest checkout and delivery I have experienced for tech. Knowing every serial was verified gave me total peace of mind.",
  },
  {
    name: "Ibrahim S.",
    device: "iPad Pro 11\"",
    quote: "Swapped my older tablet and upgraded in 48 hours. Clean packaging, sharp screen, zero surprises.",
  },
];

export function ReviewsSection() {
  return (
    <section className="rebox-section">
      <div className="rebox-container">
        <div className="mb-10 max-w-2xl">
          <span className="rebox-eyebrow">Verified Buyers</span>
          <h2 className="rebox-heading mt-3">What people are saying</h2>
          <p className="mt-3 text-sm text-[#646170] sm:text-base">
            Real feedback from buyers who switched to verified, pre-owned tech.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {REVIEWS.map((review, index) => (
            <motion.article
              key={review.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
              whileHover={{ y: -6 }}
              className="group flex flex-col justify-between rounded-2xl border border-[#ecebf0] bg-white p-6 shadow-sm transition-shadow duration-300 hover:border-[#6b50c9]/30 hover:shadow-[0_24px_50px_-24px_rgba(107,80,201,0.3)]"
            >
              <div>
                <div className="flex items-center gap-1 text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[#211832] sm:text-[15px]">
                  &ldquo;{review.quote}&rdquo;
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#ecebf0] pt-4">
                <div>
                  <p className="text-sm font-bold text-[#211832]">{review.name}</p>
                  <p className="text-xs text-[#646170]">{review.device}</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#6b50c9]/10 px-2.5 py-1 text-[11px] font-semibold text-[#6b50c9]">
                  <BadgeCheck className="h-3.5 w-3.5" /> Verified
                </span>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
export default ReviewsSection;
