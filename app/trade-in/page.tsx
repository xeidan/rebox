"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Laptop,
  ShieldCheck,
  Smartphone,
  Tablet,
} from "lucide-react";

type CategoryKey = "smartphones" | "laptops" | "tablets";
type ConditionKey = "flawless" | "good" | "fair" | "cracked";

interface DeviceModel {
  name: string;
  baseValue: number; // Base 128GB / entry value in NGN
  storages: { label: string; bonus: number }[];
}

const CATEGORIES: {
  key: CategoryKey;
  label: string;
  icon: typeof Smartphone;
  models: DeviceModel[];
}[] = [
  {
    key: "smartphones",
    label: "Smartphones",
    icon: Smartphone,
    models: [
      {
        name: "iPhone 15 Pro",
        baseValue: 950000,
        storages: [
          { label: "128GB", bonus: 0 },
          { label: "256GB", bonus: 90000 },
          { label: "512GB", bonus: 190000 },
        ],
      },
      {
        name: "iPhone 14 Pro",
        baseValue: 740000,
        storages: [
          { label: "128GB", bonus: 0 },
          { label: "256GB", bonus: 75000 },
          { label: "512GB", bonus: 150000 },
        ],
      },
      {
        name: "iPhone 13",
        baseValue: 480000,
        storages: [
          { label: "128GB", bonus: 0 },
          { label: "256GB", bonus: 55000 },
        ],
      },
      {
        name: "Samsung S23 Ultra",
        baseValue: 680000,
        storages: [
          { label: "256GB", bonus: 0 },
          { label: "512GB", bonus: 85000 },
        ],
      },
    ],
  },
  {
    key: "laptops",
    label: "Laptops",
    icon: Laptop,
    models: [
      {
        name: "MacBook Pro 14\" (M2)",
        baseValue: 1350000,
        storages: [
          { label: "512GB", bonus: 0 },
          { label: "1TB", bonus: 180000 },
        ],
      },
      {
        name: "MacBook Air (M1)",
        baseValue: 620000,
        storages: [
          { label: "256GB", bonus: 0 },
          { label: "512GB", bonus: 95000 },
        ],
      },
      {
        name: "Dell XPS 13",
        baseValue: 580000,
        storages: [
          { label: "256GB", bonus: 0 },
          { label: "512GB", bonus: 80000 },
        ],
      },
    ],
  },
  {
    key: "tablets",
    label: "Tablets",
    icon: Tablet,
    models: [
      {
        name: "iPad Pro 11\" (M2)",
        baseValue: 690000,
        storages: [
          { label: "128GB", bonus: 0 },
          { label: "256GB", bonus: 80000 },
        ],
      },
      {
        name: "iPad Air (5th Gen)",
        baseValue: 440000,
        storages: [
          { label: "64GB", bonus: 0 },
          { label: "256GB", bonus: 70000 },
        ],
      },
    ],
  },
];

const CONDITIONS: {
  key: ConditionKey;
  label: string;
  description: string;
  multiplier: number;
}[] = [
  {
    key: "flawless",
    label: "Flawless",
    description: "No visible scratches, full battery & biometrics working.",
    multiplier: 1.0,
  },
  {
    key: "good",
    label: "Good",
    description: "Light signs of use, no cracks, everything functions properly.",
    multiplier: 0.85,
  },
  {
    key: "fair",
    label: "Fair",
    description: "Noticeable scuffs or worn battery, still powers on & works.",
    multiplier: 0.65,
  },
  {
    key: "cracked",
    label: "Cracked / Faulty",
    description: "Cracked glass, screen issues, or hardware fault.",
    multiplier: 0.35,
  },
];

function formatNaira(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Math.round(amount / 1000) * 1000);
}

export default function TradeInPage() {
  const [categoryKey, setCategoryKey] = useState<CategoryKey>("smartphones");
  const currentCategory = useMemo(
    () => CATEGORIES.find((c) => c.key === categoryKey) ?? CATEGORIES[0],
    [categoryKey],
  );

  const [modelIndex, setModelIndex] = useState(0);
  const currentModel =
    currentCategory.models[modelIndex] ?? currentCategory.models[0];

  const [storageIndex, setStorageIndex] = useState(0);
  const currentStorage =
    currentModel.storages[storageIndex] ?? currentModel.storages[0];

  const [conditionKey, setConditionKey] = useState<ConditionKey>("good");
  const currentCondition =
    CONDITIONS.find((c) => c.key === conditionKey) ?? CONDITIONS[0];

  const handleCategoryChange = (key: CategoryKey) => {
    setCategoryKey(key);
    setModelIndex(0);
    setStorageIndex(0);
  };

  const handleModelChange = (index: number) => {
    setModelIndex(index);
    setStorageIndex(0);
  };

  const rawValue =
    (currentModel.baseValue + currentStorage.bonus) *
    currentCondition.multiplier;
  const lowEstimate = rawValue * 0.92;
  const highEstimate = rawValue * 1.04;

  return (
    <main className="min-h-screen bg-[#f8f7fb] px-4 py-10 text-[#211832] sm:px-6 lg:px-8 lg:py-14">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f3f0ff] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#6b50c9]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Rebox Trade-In Estimator
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#211832] sm:text-4xl">
            Get an instant swap range in Naira
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[#646170]">
            Estimate what your current device is worth toward a verified upgrade.
            Final offer is locked after Rebox Verify inspection.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Configurator */}
          <div className="space-y-6 rounded-[2rem] border border-[#e8e3f3] bg-white p-6 shadow-[0_18px_50px_-32px_rgba(33,24,50,0.14)] sm:p-8 lg:col-span-2">
            {/* Step 1: Category */}
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#646170]">
                1. Device category
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2.5">
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  const active = cat.key === categoryKey;
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      onClick={() => handleCategoryChange(cat.key)}
                      className={`flex flex-col items-center gap-2 rounded-2xl border p-4 text-xs font-bold transition ${
                        active
                          ? "border-[#6b50c9] bg-[#f3f0ff] text-[#6b50c9]"
                          : "border-[#ebe7f4] bg-[#faf9fd] text-[#646170] hover:border-[#6b50c9]/40"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Model */}
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#646170]">
                2. Select model
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {currentCategory.models.map((model, idx) => {
                  const active = idx === modelIndex;
                  return (
                    <button
                      key={model.name}
                      type="button"
                      onClick={() => handleModelChange(idx)}
                      className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                        active
                          ? "border-[#6b50c9] bg-[#6b50c9] text-white"
                          : "border-[#ebe7f4] bg-[#faf9fd] text-[#211832] hover:border-[#6b50c9]/40"
                      }`}
                    >
                      {model.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Storage */}
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#646170]">
                3. Storage capacity
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {currentModel.storages.map((s, idx) => {
                  const active = idx === storageIndex;
                  return (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => setStorageIndex(idx)}
                      className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                        active
                          ? "border-[#6b50c9] bg-[#f3f0ff] text-[#6b50c9]"
                          : "border-[#ebe7f4] bg-[#faf9fd] text-[#211832] hover:border-[#6b50c9]/40"
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 4: Condition */}
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#646170]">
                4. Physical &amp; functional condition
              </p>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {CONDITIONS.map((cond) => {
                  const active = cond.key === conditionKey;
                  return (
                    <button
                      key={cond.key}
                      type="button"
                      onClick={() => setConditionKey(cond.key)}
                      className={`rounded-2xl border p-4 text-left transition ${
                        active
                          ? "border-[#6b50c9] bg-[#f3f0ff]"
                          : "border-[#ebe7f4] bg-[#faf9fd] hover:border-[#6b50c9]/40"
                      }`}
                    >
                      <p className="text-sm font-bold text-[#211832]">
                        {cond.label}
                      </p>
                      <p className="mt-1 text-xs leading-snug text-[#646170]">
                        {cond.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Live Estimate Card */}
          <aside className="flex flex-col justify-between rounded-[2rem] border border-[#e8e3f3] bg-[#211832] p-6 text-white shadow-[0_18px_50px_-25px_rgba(33,24,50,0.45)] sm:p-8">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#c7b8ff]">
                Estimated Swap Range
              </p>
              <p className="mt-3 text-3xl font-extrabold tracking-tight">
                {formatNaira(lowEstimate)} – {formatNaira(highEstimate)}
              </p>
              <p className="mt-2 text-xs text-white/70">
                {currentModel.name} · {currentStorage.label} ·{" "}
                {currentCondition.label}
              </p>

              <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-5 text-xs text-white/80">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#a58fff]" />
                  Indicative market estimate only—no hidden deductions.
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#a58fff]" />
                  Final credit confirmed after IMEI &amp; physical inspection.
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#a58fff]" />
                  Works with Rebox Verify Device Passports.
                </li>
              </ul>
            </div>

            <div className="mt-8 space-y-2.5">
              <Link
                href={`/products/${categoryKey}`}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#6b50c9] px-5 text-xs font-bold text-white transition hover:bg-[#7d63d6]"
              >
                Apply toward a verified upgrade
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/verify/RBX-DEMO-001"
                className="inline-flex h-10 w-full items-center justify-center rounded-full border border-white/20 px-5 text-xs font-semibold text-white/85 transition hover:border-white/40 hover:text-white"
              >
                Preview a Device Passport
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
