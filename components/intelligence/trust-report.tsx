"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  HelpCircle,
  Lock,
  ShieldCheck,
  ShieldOff,
} from "lucide-react";

export type CheckStatus =
  | "Verified"
  | "Clear"
  | "Flagged"
  | "Not Checked"
  | "Unavailable";

export interface PassportCheckItem {
  id: string;
  label: string;
  status: CheckStatus;
  detail: string;
  checkedAt?: string | null;
}

export interface TrustReportProps {
  passportId: string;
  deviceName: string;
  modelCode?: string;
  storage?: string;
  imeiMasked?: string;
  evidenceHash?: string;
  lastUpdated?: string;
  checks: PassportCheckItem[];
  aiSummary?: string;
}

const STATUS_STYLES: Record<
  CheckStatus,
  { badge: string; icon: typeof CheckCircle2 }
> = {
  Verified: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: CheckCircle2,
  },
  Clear: {
    badge: "bg-violet-50 text-[#6b50c9] border-violet-200",
    icon: ShieldCheck,
  },
  Flagged: {
    badge: "bg-rose-50 text-rose-700 border-rose-200",
    icon: AlertTriangle,
  },
  "Not Checked": {
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    icon: HelpCircle,
  },
  Unavailable: {
    badge: "bg-slate-100 text-slate-600 border-slate-200",
    icon: ShieldOff,
  },
};

export default function TrustReport({
  passportId,
  deviceName,
  modelCode,
  storage,
  imeiMasked,
  evidenceHash,
  lastUpdated,
  checks,
  aiSummary,
}: TrustReportProps) {
  const [copiedHash, setCopiedHash] = useState(false);

  const handleCopyHash = async () => {
    if (!evidenceHash) return;
    await navigator.clipboard.writeText(evidenceHash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 1800);
  };

  return (
    <section className="rounded-[2rem] border border-[#e8e3f3] bg-white p-6 shadow-[0_18px_50px_-32px_rgba(33,24,50,0.16)] sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#f1eef6] pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f3f0ff] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#6b50c9]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Rebox Device Passport
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#211832] sm:text-3xl">
            {deviceName}
          </h2>
          <p className="mt-1 text-sm text-[#646170]">
            {[modelCode, storage, imeiMasked ? `IMEI ${imeiMasked}` : null]
              .filter(Boolean)
              .join(" · ") || "Identity details pending verification"}
          </p>
        </div>

        <div className="rounded-2xl border border-[#ebe7f4] bg-[#faf9fd] px-4 py-3 text-right">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#646170]">
            Passport ID
          </p>
          <p className="mt-0.5 font-mono text-sm font-bold text-[#211832]">
            {passportId}
          </p>
          {lastUpdated && (
            <p className="mt-1 text-[11px] text-[#777384]">
              Updated {lastUpdated}
            </p>
          )}
        </div>
      </div>

      {aiSummary && (
        <div className="mt-6 rounded-2xl border border-[#e6e0f5] bg-[#f8f6fc] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6b50c9]">
            Plain-English Verification Brief
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#211832]">
            {aiSummary}
          </p>
        </div>
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {checks.map((item) => {
          const style = STATUS_STYLES[item.status];
          const Icon = style.icon;
          return (
            <div
              key={item.id}
              className="flex items-start justify-between gap-3 rounded-2xl border border-[#ebe7f4] bg-white p-4 transition hover:border-[#6b50c9]/30"
            >
              <div>
                <p className="text-sm font-bold text-[#211832]">{item.label}</p>
                <p className="mt-0.5 text-xs leading-snug text-[#646170]">
                  {item.detail}
                </p>
                {item.checkedAt && (
                  <p className="mt-1.5 text-[10px] text-[#8a8599]">
                    Checked {item.checkedAt}
                  </p>
                )}
              </div>

              <span
                className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold ${style.badge}`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.status}
              </span>
            </div>
          );
        })}
      </div>

      {evidenceHash && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#ebe7f4] bg-[#faf9fd] px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <Lock className="h-4 w-4 shrink-0 text-[#6b50c9]" />
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#646170]">
                SHA-256 Evidence Hash
              </p>
              <p className="truncate font-mono text-xs text-[#211832]">
                {evidenceHash}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyHash}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#ded8ec] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#211832] transition hover:border-[#6b50c9] hover:text-[#6b50c9]"
          >
            {copiedHash ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Hash
              </>
            )}
          </button>
        </div>
      )}
    </section>
  );
}
