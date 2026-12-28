"use client";

import { useCallback, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  Cpu,
  Laptop,
  Loader2,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tablet,
} from "lucide-react";
import DeviceDetection, {
  type DetectedDevice,
} from "@/components/intelligence/device-detection";

type Device = {
  id: number;
  brand: string;
  model: string;
  model_number: string | null;
  category: string;
  release_year: number | null;
  specifications: Record<string, unknown>;
};

type Variant = {
  id: number;
  model_number: string;
  region: string | null;
  storage: string | null;
  connectivity: string | null;
  specifications: Record<string, unknown>;
};

type Candidate = {
  device: Device;
  variants: Variant[];
};

type Result = {
  detected: boolean;
  status: string;
  reason?: string;
  device: Device | null;
  variant: Variant | null;
  variants?: Variant[];
  confidence: number;
  confidenceLevel?: string;
};

const QUICK_EXAMPLES = [
  { label: "Apple iPhone 15 Pro", type: "model" as const, icon: Smartphone },
  { label: "Samsung Galaxy S24 Ultra", type: "model" as const, icon: Smartphone },
  { label: "MacBook Pro M3", type: "model" as const, icon: Laptop },
  { label: "iPad Air", type: "model" as const, icon: Tablet },
];

function formatLabel(value: string) {
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatValue(value: unknown): string {
  if (Array.isArray(value)) return value.map(formatValue).join(", ");

  if (value && typeof value === "object") {
    return Object.entries(value as Record<string, unknown>)
      .map(([key, item]) => `${formatLabel(key)}: ${formatValue(item)}`)
      .join(" · ");
  }

  if (value === null || value === undefined || value === "") {
    return "Not available";
  }

  return String(value);
}

function DevicePageContent() {
  const searchParams = useSearchParams();
  const queryModel = searchParams.get("model");

  const [type, setType] = useState<"model" | "model_number">("model");
  const [value, setValue] = useState(queryModel ?? "");
  const [browserDevice, setBrowserDevice] =
    useState<DetectedDevice | null>(null);

  const [result, setResult] = useState<Result | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(
    null,
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [requestBrand, setRequestBrand] = useState("");
  const [requestModel, setRequestModel] = useState("");
  const [requestModelNumber, setRequestModelNumber] = useState("");
  const [requestCategory, setRequestCategory] = useState("");
  const [requestDetails, setRequestDetails] = useState("");
  const [requestLoading, setRequestLoading] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [requestSubmitted, setRequestSubmitted] = useState(false);

  const handleDeviceDetected = useCallback(
    (device: DetectedDevice) => {
      setBrowserDevice(device);

      if (device.model && !queryModel) {
        setType("model");
        setValue(device.model);
      }
    },
    [queryModel],
  );

  const selectedVariant =
    result?.variants?.find((variant) => variant.id === selectedVariantId) ??
    result?.variant ??
    null;

  const specifications =
    selectedVariant?.specifications &&
    Object.keys(selectedVariant.specifications).length > 0
      ? selectedVariant.specifications
      : result?.device?.specifications ?? {};

  async function identifyDevice(event: React.FormEvent) {
    event.preventDefault();

    if (!value.trim()) {
      setError("Enter a device model or model number.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);
    setCandidates([]);
    setSelectedVariantId(null);
    setRequestSubmitted(false);
    setRequestError("");

    try {
      const response = await fetch("/api/devices/detect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          value: value.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Device identification failed.");
      }

      if (data.status === "ambiguous" && data.candidates?.length) {
        setCandidates(data.candidates);
        return;
      }

      setResult(data);

      if (data.variant?.id) {
        setSelectedVariantId(data.variant.id);
      } else if (data.variants?.length === 1) {
        setSelectedVariantId(data.variants[0].id);
      }

      if (!data.detected) {
        if (type === "model_number") {
          setRequestModelNumber(value.trim());
        } else {
          setRequestModel(value.trim());
        }
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to identify this device.",
      );
    } finally {
      setLoading(false);
    }
  }

  function selectCandidate(candidate: Candidate) {
    setResult({
      detected: true,
      status: "matched",
      device: candidate.device,
      variant:
        candidate.variants.length === 1 ? candidate.variants[0] : null,
      variants: candidate.variants,
      confidence: 1,
    });

    setSelectedVariantId(
      candidate.variants.length === 1 ? candidate.variants[0].id : null,
    );

    setCandidates([]);
  }

  async function submitCatalogueRequest(event: React.FormEvent) {
    event.preventDefault();

    if (
      !requestBrand.trim() &&
      !requestModel.trim() &&
      !requestModelNumber.trim()
    ) {
      setRequestError("Enter at least a brand, model or model number.");
      return;
    }

    setRequestLoading(true);
    setRequestError("");

    try {
      const response = await fetch("/api/devices/catalogue-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand: requestBrand,
          model: requestModel,
          model_number: requestModelNumber,
          category: requestCategory,
          details: requestDetails,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to submit your request.");
      }

      setRequestSubmitted(true);
    } catch (err) {
      setRequestError(
        err instanceof Error
          ? err.message
          : "Unable to submit your request. Please try again.",
      );
    } finally {
      setRequestLoading(false);
    }
  }

  const showCatalogueRequest =
    result !== null && !result.detected && result.status !== "ambiguous";

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f8f7fb] px-4 py-12 text-[#211832] sm:px-6 sm:py-16">

      <DeviceDetection onDetected={handleDeviceDetected} />

      <div className="relative mx-auto max-w-3xl">

        {/* Hero Heading */}
        <div className="mb-9 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e4def4] bg-white px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#6b50c9] shadow-sm">
            <Sparkles className="h-3.5 w-3.5" />
            Rebox Device Intelligence
          </span>

          <h1 className="mt-4 text-4xl font-black tracking-tight text-[#211832] sm:text-5xl">
            Identify your{" "}
            device.
          </h1>

          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#646170] sm:text-base">
            Find your exact device model, regional variant, and verified
            hardware specifications in seconds.
          </p>
          <AnimatePresence>
            {browserDevice && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mx-auto mt-5 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-[#e5e0f2] bg-white px-4 py-2 text-xs shadow-sm"
              >
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="font-bold text-[#211832]">
                  {browserDevice.deviceName}
                </span>
                <span className="text-[#9690a0]">·</span>
                <span className="text-[#646170]">
                  {browserDevice.deviceDetails}
                </span>
                {!browserDevice.model && (
                  <>
                    <span className="text-[#9690a0]">·</span>
                    <span className="font-medium text-[#6b50c9]">
                      Enter exact model below
                    </span>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Lookup Card */}
        <form
          onSubmit={identifyDevice}
          className="rounded-[2rem] border border-[#e8e3f3] bg-white p-6 shadow-[0_24px_60px_-32px_rgba(33,24,50,0.2)] sm:p-8"
        >
          {/* Toggle Tabs */}
          <div className="mb-6 inline-flex flex-wrap gap-1.5 rounded-full bg-[#f4f2f9] p-1">
            <button
              type="button"
              onClick={() => {
                setType("model");
                setResult(null);
                setCandidates([]);
                setError("");
              }}
              className={`rounded-full px-5 py-2.5 text-xs font-bold transition ${
                type === "model"
                  ? "bg-[#6b50c9] text-white shadow-sm"
                  : "text-[#646170] hover:text-[#211832]"
              }`}
            >
              Brand and model
            </button>

            <button
              type="button"
              onClick={() => {
                setType("model_number");
                setResult(null);
                setCandidates([]);
                setError("");
              }}
              className={`rounded-full px-5 py-2.5 text-xs font-bold transition ${
                type === "model_number"
                  ? "bg-[#6b50c9] text-white shadow-sm"
                  : "text-[#646170] hover:text-[#211832]"
              }`}
            >
              Model number
            </button>
          </div>

          <label className="mb-2 block text-sm font-bold text-[#211832]">
            {type === "model"
              ? "Enter brand and model"
              : "Enter regional model number"}
          </label>

          {/* Input with Rebox thin gradient focus border */}
          <div className="rebox-search-shell flex h-14 items-center px-3">
            <Search className="mr-2.5 h-[18px] w-[18px] shrink-0 text-[#898493]" />
            <input
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder={
                type === "model"
                  ? "e.g. Apple iPhone 15 Pro"
                  : "e.g. A3102"
              }
              maxLength={120}
              className="h-full w-full bg-transparent text-sm font-medium text-[#211832] outline-none placeholder:font-normal placeholder:text-[#9690a0]"
            />
          </div>

          {/* Quick Example Pills */}
          {type === "model" && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-[#898493]">
                Try:
              </span>
              {QUICK_EXAMPLES.map(({ label, icon: Icon }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    setType("model");
                    setValue(label);
                    setError("");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#ebe7f4] bg-[#faf9fd] px-3 py-1.5 text-[11px] font-semibold text-[#646170] transition hover:border-[#6b50c9]/40 hover:bg-[#f3f0ff] hover:text-[#6b50c9]"
                >
                  <Icon className="h-3 w-3 text-[#6b50c9]" />
                  {label}
                </button>
              ))}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 flex h-13 w-full items-center justify-center gap-2 rounded-full bg-[#6b50c9] text-sm font-bold text-white shadow-[0_12px_28px_-10px_rgba(107,80,201,0.65)] transition hover:-translate-y-0.5 hover:bg-[#5a40b5] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Identifying device...
              </>
            ) : (
              "Identify my device"
            )}
          </button>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600"
            >
              {error}
            </p>
          )}
        </form>

        {/* Ambiguous Candidates */}
        <AnimatePresence>
          {candidates.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-6 rounded-[2rem] border border-[#e8e3f3] bg-white p-6 shadow-sm sm:p-8"
            >
              <h2 className="text-xl font-extrabold text-[#211832]">
                Multiple possible matches
              </h2>

              <p className="mt-1.5 text-sm text-[#646170]">
                Select the device that matches yours.
              </p>

              <div className="mt-5 space-y-3">
                {candidates.map((candidate) => (
                  <button
                    key={candidate.device.id}
                    type="button"
                    onClick={() => selectCandidate(candidate)}
                    className="w-full rounded-2xl border border-[#ece8f4] bg-[#faf9fd] p-4 text-left transition hover:border-[#6b50c9] hover:bg-[#f3f0ff]"
                  >
                    <span className="block font-bold text-[#211832]">
                      {candidate.device.brand} {candidate.device.model}
                    </span>

                    <span className="mt-1 block text-xs text-[#646170]">
                      {candidate.device.category}
                      {candidate.device.release_year
                        ? ` · ${candidate.device.release_year}`
                        : ""}
                    </span>

                    {candidate.variants.length > 0 && (
                      <span className="mt-2 block text-[11px] font-medium text-[#6b50c9]">
                        {candidate.variants
                          .map((variant) => variant.model_number)
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Match Result */}
        <AnimatePresence>
          {result && (
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-6 rounded-[2rem] border border-[#e8e3f3] bg-white p-6 shadow-[0_18px_50px_-30px_rgba(33,24,50,0.18)] sm:p-8"
            >
              {result.detected && result.device ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600">
                      <ShieldCheck className="h-4 w-4" />
                      Catalogue match
                    </span>

                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200/70">
                      {Math.round(result.confidence * 100)}% confidence
                    </span>
                  </div>

                  <h2 className="mt-4 text-2xl font-black text-[#211832] sm:text-3xl">
                    {result.device.brand} {result.device.model}
                  </h2>

                  <p className="mt-1.5 text-sm text-[#646170]">
                    {result.device.category}
                    {result.device.release_year
                      ? ` · ${result.device.release_year}`
                      : ""}
                  </p>

                  {result.variants && result.variants.length > 0 && (
                    <div className="mt-6">
                      <label
                        htmlFor="device-variant"
                        className="mb-2 block text-sm font-bold text-[#211832]"
                      >
                        Select device variant
                      </label>

                      <select
                        id="device-variant"
                        value={selectedVariantId ?? ""}
                        onChange={(event) =>
                          setSelectedVariantId(
                            event.target.value
                              ? Number(event.target.value)
                              : null,
                          )
                        }
                        className="h-12 w-full rounded-xl border border-[#e5e0f0] bg-[#faf9fd] px-4 text-sm font-medium text-[#211832] outline-none focus:border-[#6b50c9]"
                      >
                        <option value="">Choose a variant</option>

                        {result.variants.map((variant) => (
                          <option key={variant.id} value={variant.id}>
                            {[
                              variant.model_number,
                              variant.region,
                              variant.storage,
                              variant.connectivity,
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {selectedVariant && (
                    <div className="mt-6 rounded-2xl border border-[#e5ddf8] bg-[#f6f3ff] p-5">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#6b50c9]">
                        Selected variant
                      </h3>

                      <div className="mt-3 grid grid-cols-2 gap-4">
                        {[
                          ["Model number", selectedVariant.model_number],
                          ["Region", selectedVariant.region],
                          ["Storage", selectedVariant.storage],
                          ["Connectivity", selectedVariant.connectivity],
                        ].map(([label, item]) => (
                          <div key={label}>
                            <p className="text-xs text-[#646170]">{label}</p>
                            <p className="mt-1 text-sm font-bold text-[#211832]">
                              {item || "Not available"}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-6">
                    <h3 className="text-sm font-bold text-[#211832]">
                      Specifications
                    </h3>

                    {Object.keys(specifications).length > 0 ? (
                      <div className="mt-3 divide-y divide-[#f1eef6] overflow-hidden rounded-2xl border border-[#ece8f4]">
                        {Object.entries(specifications).map(([key, item]) => (
                          <div
                            key={key}
                            className="flex flex-col gap-1 bg-white px-4 py-3.5 sm:flex-row sm:justify-between sm:gap-6"
                          >
                            <p className="text-sm text-[#646170]">
                              {formatLabel(key)}
                            </p>

                            <p className="text-sm font-semibold text-[#211832] sm:text-right">
                              {formatValue(item)}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-3 text-sm text-[#646170]">
                        Specifications have not been added to the catalogue yet.
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <div>
                  <h2 className="text-xl font-extrabold text-[#211832]">
                    Device not found
                  </h2>

                  <p className="mt-2 text-sm text-[#646170]">
                    {result.reason ||
                      "This device could not be matched to the Rebox catalogue."}
                  </p>

                  <p className="mt-3 text-sm text-[#646170]">
                    You can submit its details below so it can be considered for
                    inclusion in the catalogue.
                  </p>
                </div>
              )}
            </motion.section>
          )}
        </AnimatePresence>

        {/* Catalogue Request Form */}
        {showCatalogueRequest && (
          <section className="mt-6 rounded-[2rem] border border-[#e8e3f3] bg-white p-6 shadow-sm sm:p-8">
            {requestSubmitted ? (
              <div className="py-4 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="h-7 w-7" />
                </div>

                <h2 className="mt-4 text-xl font-extrabold text-[#211832]">
                  Request submitted
                </h2>

                <p className="mx-auto mt-2 max-w-md text-sm text-[#646170]">
                  Your device has been submitted for catalogue review. It has
                  not yet been identified or added to the catalogue.
                </p>
              </div>
            ) : (
              <>
                <h2 className="text-xl font-extrabold text-[#211832]">
                  Can&apos;t find your device?
                </h2>

                <p className="mt-1.5 text-sm text-[#646170]">
                  Submit its details for review by the Rebox team.
                </p>

                <form
                  onSubmit={submitCatalogueRequest}
                  className="mt-6 space-y-4"
                >
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#211832]">
                      Brand
                    </label>
                    <input
                      value={requestBrand}
                      onChange={(event) => setRequestBrand(event.target.value)}
                      placeholder="e.g. Apple, Samsung, Google"
                      maxLength={80}
                      className="h-12 w-full rounded-xl border border-[#e5e0f0] bg-[#faf9fd] px-4 text-sm text-[#211832] outline-none focus:border-[#6b50c9]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#211832]">
                      Model
                    </label>
                    <input
                      value={requestModel}
                      onChange={(event) => setRequestModel(event.target.value)}
                      placeholder="e.g. iPhone 15 Pro"
                      maxLength={120}
                      className="h-12 w-full rounded-xl border border-[#e5e0f0] bg-[#faf9fd] px-4 text-sm text-[#211832] outline-none focus:border-[#6b50c9]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#211832]">
                      Model number
                    </label>
                    <input
                      value={requestModelNumber}
                      onChange={(event) =>
                        setRequestModelNumber(event.target.value)
                      }
                      placeholder="e.g. A3102"
                      maxLength={80}
                      className="h-12 w-full rounded-xl border border-[#e5e0f0] bg-[#faf9fd] px-4 text-sm text-[#211832] outline-none focus:border-[#6b50c9]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#211832]">
                      Category
                    </label>
                    <select
                      value={requestCategory}
                      onChange={(event) =>
                        setRequestCategory(event.target.value)
                      }
                      className="h-12 w-full rounded-xl border border-[#e5e0f0] bg-[#faf9fd] px-4 text-sm text-[#211832] outline-none focus:border-[#6b50c9]"
                    >
                      <option value="">Select category</option>
                      <option value="Smartphone">Smartphone</option>
                      <option value="Laptop">Laptop</option>
                      <option value="Tablet">Tablet</option>
                      <option value="Smartwatch">Smartwatch</option>
                      <option value="Gaming">Gaming</option>
                      <option value="Audio">Audio</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#211832]">
                      Additional details (optional)
                    </label>
                    <textarea
                      value={requestDetails}
                      onChange={(event) =>
                        setRequestDetails(event.target.value)
                      }
                      placeholder="Any other information that may help identify this device."
                      maxLength={1000}
                      rows={3}
                      className="w-full rounded-xl border border-[#e5e0f0] bg-[#faf9fd] px-4 py-3 text-sm text-[#211832] outline-none focus:border-[#6b50c9]"
                    />
                  </div>

                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="hidden"
                    onChange={() => {}}
                  />

                  {requestError && (
                    <p role="alert" className="text-sm font-medium text-red-600">
                      {requestError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={requestLoading}
                    className="h-13 w-full rounded-full bg-[#6b50c9] text-sm font-bold text-white shadow-[0_12px_28px_-10px_rgba(107,80,201,0.65)] transition hover:bg-[#5a40b5] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {requestLoading
                      ? "Submitting request..."
                      : "Submit device for review"}
                  </button>
                </form>
              </>
            )}
          </section>
        )}
      </div>
    </main>
  );
}

export default function DevicePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f8f7fb]" />}>
      <DevicePageContent />
    </Suspense>
  );
}
