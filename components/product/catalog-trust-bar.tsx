"use client";

import ConditionGuideModal from "@/components/intelligence/condition-guide-modal";
import ReboxBadge from "@/components/intelligence/rebox-badge";
import Link from "next/link";
import { Scale, ShieldCheck } from "lucide-react";

export default function CatalogTrustBar() {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e8e3f3] bg-white px-4 py-3 sm:px-5">
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#211832]">
          <ShieldCheck className="h-4 w-4 text-[#6b50c9]" />
          Every listing is backed by Rebox Verify
        </span>
        <ReboxBadge passportId="RBX-DEMO-001" />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <ConditionGuideModal triggerLabel="Condition grades" />
        <Link
          href="/trade-in"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#e8e3f3] bg-[#faf9fd] px-3.5 py-1.5 text-xs font-semibold text-[#211832] transition hover:border-[#6b50c9]/40 hover:bg-[#f3f0ff] hover:text-[#6b50c9]"
        >
          <Scale className="h-3.5 w-3.5 text-[#6b50c9]" />
          Estimate trade-in
        </Link>
      </div>
    </div>
  );
}
