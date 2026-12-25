"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "How does Rebox Verify work?",
    a: "Every listed device undergoes a multi-point diagnostic covering display accuracy, battery cycle count, camera optics, biometrics, speaker clarity, and serial verification before it can be sold.",
  },
  {
    q: "What battery health do devices come with?",
    a: "We display the exact verified battery health percentage on every product listing so you know exactly what you are getting before checkout.",
  },
  {
    q: "Can I trade in or swap my current device?",
    a: "Yes. Use Rebox Verify to inspect your current device and get a transparent upgrade path into our verified marketplace.",
  },
  {
    q: "Do purchases include a warranty?",
    a: "All Rebox verified devices are backed by our buyer protection guarantee and hardware warranty for total peace of mind.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="rebox-section">
      <div className="rebox-container max-w-4xl">
        <div className="mb-10 text-center">
          <span className="rebox-eyebrow justify-center">FAQ</span>
          <h2 className="rebox-heading mt-3">Frequently asked questions</h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className={`overflow-hidden rounded-2xl border bg-white transition-colors duration-200 ${
                  isOpen ? "border-[#6b50c9]/40 shadow-[0_14px_40px_-24px_rgba(107,80,201,0.35)]" : "border-[#ecebf0]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <span className="text-sm font-bold text-[#211832] sm:text-base">{item.q}</span>
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f8f7fb] text-[#6b50c9]"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <p className="border-t border-[#ecebf0]/70 px-6 pb-5 pt-3 text-sm leading-relaxed text-[#646170]">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
export default FaqSection;
