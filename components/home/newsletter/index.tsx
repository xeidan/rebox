"use client";

import { useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Mail, ArrowRight } from "lucide-react";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) return;
    setSubmitted(true);
    setEmail("");
  };

  return (
    <section className="rebox-section">
      <div className="rebox-container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-3xl border border-[#ecebf0] bg-white px-6 py-12 shadow-[0_20px_60px_-30px_rgba(33,24,50,0.18)] sm:px-12 lg:flex lg:items-center lg:justify-between lg:gap-12 lg:py-16"
        >
          <div className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-[#6b50c9]/10 blur-3xl" />

          <div className="relative z-10 max-w-xl">
            <span className="rebox-eyebrow">
              <Mail className="h-3.5 w-3.5" /> Drop Alerts
            </span>
            <h2 className="rebox-heading mt-3">
              First dibs on <span className="rebox-electric-text">fresh drops</span> & flash deals.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#646170] sm:text-base">
              Get notified when flagship MacBooks, iPhones, and iPads pass Rebox Verify—no spam, just signal.
            </p>
          </div>

          <div className="relative z-10 mt-8 w-full max-w-md lg:mt-0">
            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-semibold text-emerald-800"
                >
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                  <span>You&apos;re in! Watch your inbox for our next verified drop.</span>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  onSubmit={handleSubmit}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col gap-3 sm:flex-row"
                >
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-12 flex-1 rounded-2xl border border-[#ecebf0] bg-[#f8f7fb] px-4 text-sm text-[#17151c] outline-none transition focus:border-[#6b50c9] focus:bg-white focus:ring-4 focus:ring-[#6b50c9]/10"
                  />
                  <button
                    type="submit"
                    className="group inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#211832] px-6 text-sm font-bold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-[#6b50c9] hover:shadow-[0_12px_30px_-8px_rgba(107,80,201,0.6)] active:scale-[0.98]"
                  >
                    Sign up
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
export default Newsletter;
