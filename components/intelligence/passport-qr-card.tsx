"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { Check, Copy, ExternalLink } from "lucide-react";

export default function PassportQrCard({ passportId }: { passportId: string }) {
  const [url, setUrl] = useState(`/verify/${encodeURIComponent(passportId)}`);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setUrl(`${window.location.origin}/verify/${encodeURIComponent(passportId)}`);
    }
  }, [passportId]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-5 rounded-[2rem] border border-[#e8e3f3] bg-white p-6 sm:p-8">
      <div className="flex flex-wrap items-center gap-5">
        <div className="rounded-2xl border border-[#ebe7f4] bg-white p-3 shadow-sm">
          <QRCodeSVG
            value={url}
            size={84}
            fgColor="#211832"
            bgColor="#ffffff"
            level="M"
          />
        </div>
        <div>
          <h3 className="text-lg font-extrabold text-[#211832]">
            Shareable QR Verification Card
          </h3>
          <p className="mt-1 max-w-md text-sm text-[#646170]">
            Scan or attach this link to WhatsApp, Instagram, or Jiji listings so
            buyers verify the exact device status before paying.
          </p>
          <p className="mt-2 max-w-md truncate font-mono text-[11px] text-[#6b50c9]">
            {url}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex h-11 items-center gap-2 rounded-full border border-[#ded8ec] bg-white px-5 text-xs font-bold text-[#211832] transition hover:border-[#6b50c9] hover:text-[#6b50c9]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              Copied Link
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy Link
            </>
          )}
        </button>

        <Link
          href="/products"
          className="inline-flex h-11 items-center gap-2 rounded-full bg-[#6b50c9] px-6 text-xs font-bold text-white shadow-sm transition hover:bg-[#5a40b5]"
        >
          Browse verified devices
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
