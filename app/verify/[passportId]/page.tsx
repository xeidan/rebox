import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import TrustReport, {
  type PassportCheckItem,
} from "@/components/intelligence/trust-report";
import PassportQrCard from "@/components/intelligence/passport-qr-card";

type Props = {
  params: Promise<{ passportId: string }>;
};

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

        <PassportQrCard passportId={cleanId} />
      </div>
    </main>
  );
}
