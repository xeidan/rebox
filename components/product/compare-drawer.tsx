"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Scale, ShieldCheck, X } from "lucide-react";

export interface ComparableDevice {
  id: string | number;
  title: string;
  slug?: string;
  brand?: string;
  price?: number;
  storage?: string;
  condition?: string;
  verifyStatus?: "Verified" | "Clear" | "Not Checked" | "Unavailable";
  warranty?: string;
}

interface CompareDrawerProps {
  items: ComparableDevice[];
  onRemove: (id: string | number) => void;
  onClear: () => void;
}

function formatNaira(amount?: number) {
  if (!amount) return "—";
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function CompareDrawer({
  items,
  onRemove,
  onClear,
}: CompareDrawerProps) {
  const [expanded, setExpanded] = useState(false);

  if (items.length === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 px-4 pb-4 sm:px-6">
      <div className="mx-auto max-w-5xl overflow-hidden rounded-[1.75rem] border border-[#ded8ec] bg-white shadow-[0_20px_60px_-20px_rgba(33,24,50,0.32)]">
        {/* Collapsed Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#211832] px-5 py-3.5 text-white">
          <div className="flex items-center gap-2.5">
            <Scale className="h-4 w-4 text-[#a58fff]" />
            <span className="text-sm font-bold">
              Compare Devices ({items.length}/3)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClear}
              className="rounded-full px-3 py-1.5 text-xs font-semibold text-white/75 transition hover:text-white"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#6b50c9] px-4 py-1.5 text-xs font-bold text-white transition hover:bg-[#7d63d6]"
            >
              {expanded ? "Hide Table" : "Compare Now"}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Expanded Comparison Table */}
        {expanded && (
          <div className="overflow-x-auto p-5">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#f1eef6]">
                  <th className="w-36 pb-3 text-xs font-bold uppercase tracking-[0.12em] text-[#646170]">
                    Spec
                  </th>
                  {items.map((item) => (
                    <th key={item.id} className="pb-3 pr-4 align-top">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-extrabold text-[#211832]">
                            {item.title}
                          </p>
                          {item.brand && (
                            <p className="text-xs font-medium text-[#777384]">
                              {item.brand}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemove(item.id)}
                          aria-label={`Remove ${item.title}`}
                          className="rounded-full p-1 text-[#777384] transition hover:bg-[#f3f0ff] hover:text-[#6b50c9]"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1eef6] text-xs">
                <tr>
                  <td className="py-3 font-bold text-[#646170]">Price</td>
                  {items.map((item) => (
                    <td key={item.id} className="py-3 font-bold text-[#211832]">
                      {formatNaira(item.price)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 font-bold text-[#646170]">Storage</td>
                  {items.map((item) => (
                    <td key={item.id} className="py-3 text-[#211832]">
                      {item.storage || "—"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 font-bold text-[#646170]">Condition</td>
                  {items.map((item) => (
                    <td key={item.id} className="py-3 text-[#211832]">
                      {item.condition || "Standard"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 font-bold text-[#646170]">
                    Rebox Verify
                  </td>
                  {items.map((item) => (
                    <td key={item.id} className="py-3">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#f3f0ff] px-2.5 py-0.5 font-bold text-[#6b50c9]">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        {item.verifyStatus || "Not Checked"}
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 font-bold text-[#646170]">Warranty</td>
                  {items.map((item) => (
                    <td key={item.id} className="py-3 text-[#211832]">
                      {item.warranty || "Pending inspection"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 font-bold text-[#646170]">Passport</td>
                  {items.map((item) => (
                    <td key={item.id} className="py-3">
                      <Link
                        href="/verify/RBX-DEMO-001"
                        className="font-bold text-[#6b50c9] hover:underline"
                      >
                        View Passport →
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
