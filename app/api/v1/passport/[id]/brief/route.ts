import { NextResponse } from "next/server";
import { createInitialDiagnostics } from "@/lib/rebox/diagnostics";
import { assessDeviceTrust } from "@/lib/rebox/trust";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const passportId = decodeURIComponent(id).toUpperCase();

  // Temporary sample checks until live Supabase passport rows are connected.
  const checks = createInitialDiagnostics({
    imei_identity: {
      status: "pass",
      notes: "Format validated and matched to reported device model.",
      checkedAt: "2026-12-28T00:00:00Z",
    },
    blacklist: {
      status: "not_checked",
      notes: "Stage 2 authoritative blacklist provider not yet connected.",
    },
    carrier_lock: {
      status: "not_checked",
      notes: "Stage 2 carrier-lock endpoint not yet connected.",
    },
    battery_health: {
      status: "unavailable",
      notes: "Requires physical diagnostic intake or screenshot OCR.",
    },
  });

  const trust = assessDeviceTrust(checks);

  const passed = checks.filter((c) => c.status === "pass").map((c) => c.label);
  const failed = checks.filter((c) => c.status === "fail").map((c) => c.label);
  const pending = checks
    .filter((c) => c.status === "not_checked" || c.status === "unavailable")
    .map((c) => c.label);

  const parts: string[] = [];
  if (failed.length > 0) {
    parts.push(`Flagged issues on: ${failed.join(", ")}.`);
  }
  if (passed.length > 0) {
    parts.push(`Verified: ${passed.join(", ")}.`);
  }
  if (pending.length > 0) {
    parts.push(
      `Not yet verified: ${pending.join(", ")}. Request a full Stage 2–3 check before finalizing payment.`,
    );
  }

  return NextResponse.json(
    {
      passportId,
      trustTier: trust.tier,
      coveragePercent: trust.coveragePercent,
      brief: parts.join(" "),
      groundedIn: {
        passedCount: passed.length,
        failedCount: failed.length,
        pendingCount: pending.length,
      },
      generatedAt: new Date().toISOString(),
    },
    {
      status: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=60",
      },
    },
  );
}
