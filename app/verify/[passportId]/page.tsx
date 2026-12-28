import Link from "next/link";
import { ArrowLeft, QrCode, ShieldCheck, ExternalLink } from "lucide-react";
import TrustReport, {
  type PassportCheckItem,
} from "@/components/intelligence/trust-report";

type Props = {
  params: Promise<{ passportId: string }>;
};

// Temporary deterministic sample data so /verify/[passportId] works immediately
// before live Supabase passport rows are connected.
const SAMPLE_CHECKS: PassportCheckItem[] = [
  {
    id: "imei",
    label: "IMEI Identity",
    status: "Verified",
    detail: "Format validated and matched to reported device model.",
    checkedAt: "Dec 28, 2026",
  },
  {
    id: "blacklist",
    label: "Blacklist & Stolen Check",
    status: "Not Checked",
    detail: "Live GSMA/blacklist provider hook scheduled for Stage 2.",
  },
  {
    id: "carrier",
    label: "Carrier / SIM Lock",
    status: "Not Checked",
    detail: "Authoritative carrier lock endpoint not yet connected.",
  },
  {
    id: "battery",
    label: "Battery Health",
    status: "Unavailable",
    detail: "Requires physical diagnostic intake or screenshot OCR.",
  },
  {
    id: "display",
    label: "Display & Biometrics",
    status: "Not Checked",
    detail: "Physical inspection checklist pending Stage 3 diagnostics.",
  },
  {
    id: "provenance",
    label: "Evidence Record Integrity",
    status: "Clear",
    detail: "Passport structure and SHA-256 hash placeholder generated.",
    checkedAt: "Dec 28, 2026",
  },
];

export default async function VerifyPassportPage({ params }: Props) {
  const { passportId } = await params;
  const cleanId = decodeURIComponent(passportId).toUpperCase();

  return (
    <main className="min-h-screen bg-[#f8f7fb] px-4 py-10 text-[#211832] sm:px-6 lg:px-8 lg:py-14">
      <div className="mx-auto max-w-4xl">
        {/* Top bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#646170] transition hover:text-[#6b50c9]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Rebox
          </Link>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e8e3f3] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#211832]">
            <ShieldCheck className="h-4 w-4 text-[#6b50c9]" />
            Public Verification Link
          </span>
        </div>

        {/* Flagship Trust Report */}
        <TrustReport
          passportId={cleanId}
          deviceName="iPhone 14 Pro"
          modelCode="A2890"
          storage="256GB"
          imeiMasked="356789******412"
          evidenceHash="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
          lastUpdated="Dec 28, 2026"
          aiSummary="Preview passport: IMEI structure is validated, and the record is ready for tamper-evident hashing. Blacklist, carrier lock, and physical diagnostics are explicitly marked Not Checked until live Stage 2–3 verification runs."
          checks={SAMPLE_CHECKS}
        />

        {/* Shareable QR Verification Card */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-5 rounded-[2rem] border border-[#e8e3f3] bg-white p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#ebe7f4] bg-[#f8f6fc] text-[#6b50c9]">
              <QrCode className="h-8 w-8" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-[#211832]">
                Shareable QR Verification Card
              </h3>
              <p className="mt-1 max-w-md text-sm text-[#646170]">
                Attach this passport link to listings on WhatsApp, Instagram, or
                Jiji so buyers can inspect the exact status before paying.
              </p>
            </div>
          </div>

          <Link
            href="/products"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-[#6b50c9] px-6 text-xs font-bold text-white shadow-sm transition hover:bg-[#5a40b5]"
          >
            Browse verified devices
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </main>
  );
}
