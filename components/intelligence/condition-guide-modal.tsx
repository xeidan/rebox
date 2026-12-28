"use client";

import { useState } from "react";
import {
  BatteryCharging,
  Camera,
  CheckCircle2,
  Fingerprint,
  HelpCircle,
  ShieldCheck,
  Smartphone,
  Volume2,
  Wifi,
  X,
} from "lucide-react";

const GRADES = [
  {
    name: "Flawless",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    screen: "No visible scratches even at arm's length.",
    body: "Clean frame and back with zero dents or deep scuffs.",
    battery: "88%+ battery health (or flagged honestly if lower).",
  },
  {
    name: "Very Good",
    badge: "bg-violet-50 text-[#6b50c9] border-violet-200",
    screen: "Faint micro-scratches only visible under direct light.",
    body: "Minor signs of normal use, no cracks or structural damage.",
    battery: "82%+ battery health, verified power delivery.",
  },
  {
    name: "Good",
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    screen: "Light visible wear, completely crack-free and responsive.",
    body: "Noticeable scuffs or small marks; 100% functional hardware.",
    battery: "78%+ battery health, holds normal daily charge.",
  },
];

const CHECKS = [
  { icon: ShieldCheck, label: "IMEI & Identity Match" },
  { icon: Smartphone, label: "Display & Touch Response" },
  { icon: Fingerprint, label: "Face ID / Biometrics" },
  { icon: Camera, label: "Front & Rear Cameras" },
  { icon: BatteryCharging, label: "Battery & Charging Port" },
  { icon: Volume2, label: "Speakers & Microphones" },
  { icon: Wifi, label: "Wi-Fi, Bluetooth & GSM" },
];

export default function ConditionGuideModal({
  triggerLabel = "How Rebox grades devices",
}: {
  triggerLabel?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-full border border-[#e8e3f3] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#646170] transition hover:border-[#6b50c9]/40 hover:bg-[#f3f0ff] hover:text-[#6b50c9]"
      >
        <HelpCircle className="h-3.5 w-3.5" />
        {triggerLabel}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#211832]/50 p-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[2rem] border border-[#e8e3f3] bg-white p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#f1eef6] pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f3f0ff] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#6b50c9]">
                  <ShieldCheck className="h-3 w-3" />
                  Transparency Standard
                </span>
                <h2 className="mt-2.5 text-xl font-extrabold text-[#211832] sm:text-2xl">
                  Condition Grades &amp; What We Check
                </h2>
                <p className="mt-1 text-xs text-[#646170]">
                  If a check hasn&apos;t been run yet, its Device Passport marks it
                  honestly as <strong className="text-[#211832]">Not Checked</strong>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close modal"
                className="rounded-full p-2 text-[#646170] transition hover:bg-[#f3f0ff] hover:text-[#6b50c9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Grade Tiers */}
            <div className="mt-5 space-y-3">
              {GRADES.map((grade) => (
                <div
                  key={grade.name}
                  className="rounded-2xl border border-[#ebe7f4] bg-[#faf9fd] p-4"
                >
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${grade.badge}`}
                  >
                    {grade.name}
                  </span>
                  <ul className="mt-2.5 space-y-1 text-xs text-[#646170]">
                    <li>
                      <strong className="text-[#211832]">Screen:</strong>{" "}
                      {grade.screen}
                    </li>
                    <li>
                      <strong className="text-[#211832]">Body:</strong>{" "}
                      {grade.body}
                    </li>
                    <li>
                      <strong className="text-[#211832]">Battery:</strong>{" "}
                      {grade.battery}
                    </li>
                  </ul>
                </div>
              ))}
            </div>

            {/* Functional Checklist */}
            <div className="mt-6">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#646170]">
                Core Inspection Checklist
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {CHECKS.map(({ icon: Icon, label }) => (
                  <div
                    key={label}
                    className="flex items-center gap-2 rounded-xl border border-[#ebe7f4] bg-white px-3 py-2.5 text-xs font-semibold text-[#211832]"
                  >
                    <Icon className="h-4 w-4 shrink-0 text-[#6b50c9]" />
                    <span className="truncate">{label}</span>
                  </div>
                ))}
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span className="truncate">SHA-256 Hash Log</span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="h-10 rounded-full bg-[#6b50c9] px-6 text-xs font-bold text-white transition hover:bg-[#5a40b5]"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
