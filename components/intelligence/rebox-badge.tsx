"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, HelpCircle, Loader2, ShieldCheck } from "lucide-react";

type TrustTier =
  | "Verified"
  | "Partially Verified"
  | "Flagged"
  | "Unverified";

interface PassportApiResponse {
  passportId: string;
  trust: {
    tier: TrustTier;
    coveragePercent: number;
    score: number | null;
  };
  verifyUrl: string;
}

const TIER_STYLES: Record<
  TrustTier,
  { wrap: string; dot: string; icon: typeof ShieldCheck }
> = {
  Verified: {
    wrap: "border-emerald-200 bg-emerald-50 text-emerald-800 hover:border-emerald-300",
    dot: "bg-emerald-500",
    icon: ShieldCheck,
  },
  "Partially Verified": {
    wrap: "border-violet-200 bg-[#f3f0ff] text-[#6b50c9] hover:border-[#6b50c9]/50",
    dot: "bg-[#6b50c9]",
    icon: ShieldCheck,
  },
  Flagged: {
    wrap: "border-rose-200 bg-rose-50 text-rose-800 hover:border-rose-300",
    dot: "bg-rose-500",
    icon: AlertTriangle,
  },
  Unverified: {
    wrap: "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300",
    dot: "bg-slate-400",
    icon: HelpCircle,
  },
};

export default function ReboxBadge({
  passportId,
  apiBaseUrl = "",
}: {
  passportId: string;
  apiBaseUrl?: string;
}) {
  const [data, setData] = useState<PassportApiResponse | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(
      `${apiBaseUrl}/api/v1/passport/${encodeURIComponent(passportId)}`,
    )
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch passport");
        return res.json();
      })
      .then((json: PassportApiResponse) => {
        if (active) setData(json);
      })
      .catch(() => {
        if (active) setError(true);
      });

    return () => {
      active = false;
    };
  }, [passportId, apiBaseUrl]);

  if (error) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
        <HelpCircle className="h-3.5 w-3.5" />
        Rebox Verify unavailable
      </span>
    );
  }

  if (!data) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e8e3f3] bg-white px-3 py-1.5 text-xs font-semibold text-[#646170]">
        <Loader2 className="h-3.5 w-3.5 animate-spin text-[#6b50c9]" />
        Checking Rebox Passport…
      </span>
    );
  }

  const style = TIER_STYLES[data.trust.tier] ?? TIER_STYLES.Unverified;
  const Icon = style.icon;

  return (
    <Link
      href={data.verifyUrl}
      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${style.wrap}`}
    >
      <span className={`h-2 w-2 rounded-full ${style.dot}`} />
      <Icon className="h-3.5 w-3.5" />
      <span>{data.trust.tier}</span>
      <span className="font-mono text-[10px] opacity-75">
        {data.trust.coveragePercent}% checked
      </span>
    </Link>
  );
}
