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

  return NextResponse.json(
    {
      schemaVersion: "1.0.0",
      passportId,
      device: {
        name: "iPhone 14 Pro",
        modelCode: "A2890",
        storage: "256GB",
        imeiMasked: "356789******412",
      },
      trust,
      evidenceHash:
        "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      checks,
      verifyUrl: `/verify/${encodeURIComponent(passportId)}`,
      generatedAt: new Date().toISOString(),
    },
    {
      status: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
        "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
      },
    },
  );
}
