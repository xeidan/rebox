export type DiagnosticStatus = "pass" | "fail" | "not_checked" | "unavailable";

export interface DiagnosticCheck {
  id: string;
  label: string;
  weight: number; // Contribution toward reproducible hardware score
  status: DiagnosticStatus;
  notes?: string;
  checkedAt?: string | null;
}

export const CORE_DIAGNOSTIC_TEMPLATE: Omit<DiagnosticCheck, "status">[] = [
  { id: "imei_identity", label: "IMEI & Identity Match", weight: 20 },
  { id: "blacklist", label: "Blacklist / Stolen Registry", weight: 20 },
  { id: "carrier_lock", label: "Carrier / SIM Lock", weight: 15 },
  { id: "display_touch", label: "Display & Touch Response", weight: 15 },
  { id: "biometrics", label: "Face ID / Fingerprint", weight: 10 },
  { id: "battery_health", label: "Battery Health & Power", weight: 10 },
  { id: "cameras_audio", label: "Cameras, Speakers & Mic", weight: 10 },
];

export function createInitialDiagnostics(
  overrides: Partial<Record<string, Partial<DiagnosticCheck>>> = {},
): DiagnosticCheck[] {
  return CORE_DIAGNOSTIC_TEMPLATE.map((item) => ({
    ...item,
    status: overrides[item.id]?.status ?? "not_checked",
    notes: overrides[item.id]?.notes,
    checkedAt: overrides[item.id]?.checkedAt ?? null,
  }));
}
