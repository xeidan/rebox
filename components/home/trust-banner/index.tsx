"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, Sparkles, Cpu } from "lucide-react";

export function TrustBanner() {
  return (
    <section className="rebox-section">
      <div className="rebox-container">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="rebox-electric-bg relative overflow-hidden rounded-3xl px-6 py-14 text-white shadow-[0_30px_90px_-20px_rgba(107,80,201,0.55)] sm:px-12 lg:px-16 lg:py-20"
        >
          {/* Animated Ambient Orbs */}
          <div className="rebox-glow-orb pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-violet-400/30 blur-3xl" />
          <div className="rebox-glow-orb pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-sky-400/20 blur-3xl" />

          {/* Subtle Tech Grid Overlay */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />

          <div className="relative z-10 flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-violet-100 backdrop-blur-md">
                <ShieldCheck className="h-3.5 w-3.5 text-sky-300" />
                Rebox Intelligence
              </span>

              <h2 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
                Every device verified before it reaches your hands.
              </h2>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-violet-100/85 sm:text-lg">
                Instant hardware diagnostics, battery health scoring, and serial-level authenticity checks—so buying pre-owned feels brand new.
              </p>

              <div className="mt-7 flex flex-wrap gap-3 text-xs font-medium text-violet-100/90">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 backdrop-blur">
                  <Cpu className="h-3.5 w-3.5 text-sky-300" /> 70-Point Inspection
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 backdrop-blur">
                  <Sparkles className="h-3.5 w-3.5 text-amber-300" /> Verified Battery Health
                </span>
              </div>
            </div>

            <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">
              <Link
                href="/device"
                className="group inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-7 py-4 text-sm font-bold text-[#211832] shadow-lg transition duration-200 hover:-translate-y-0.5 hover:bg-violet-50 hover:shadow-xl active:scale-[0.98]"
              >
                Verify a Device
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              <Link
                href="/shop"
                className="inline-flex items-center justify-center rounded-2xl border border-white/25 bg-white/10 px-7 py-4 text-sm font-semibold text-white backdrop-blur-md transition duration-200 hover:bg-white/20"
              >
                Explore Verified Stock
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
export default TrustBanner;
