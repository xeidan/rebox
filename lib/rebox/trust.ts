import type { DiagnosticCheck } from "./diagnostics";
import { calculateTransparentScore } from "./score";

export type TrustTier =
  | "Verified"
  | "Partially Verified"
  | "Flagged"
  | "Unverified";

export interface TrustAssessment {
  tier: TrustTier;
  reason: string;
  coveragePercent: number;
  score: number | null;
}

export function assessDeviceTrust(checks: DiagnosticCheck[]): TrustAssessment {
  const breakdown = calculateTransparentScore(checks);

  if (breakdown.failedCount > 0) {
    return {
      tier: "Flagged",
      reason: `${breakdown.failedCount} check(s) failed inspection or registry verification.`,
      coveragePercent: breakdown.coveragePercent,
      score: breakdown.score,
    };
  }

  if (breakdown.checkedWeight === 0) {
    return {
      tier: "Unverified",
      reason: "No diagnostic or registry checks have been completed yet.",
      coveragePercent: 0,
      score: null,
    };
  }

  if (breakdown.isComplete) {
    return {
      tier: "Verified",
      reason: "All core checks passed with 100% coverage.",
      coveragePercent: 100,
      score: breakdown.score,
    };
  }

  return {
    tier: "Partially Verified",
    reason: `${breakdown.coveragePercent}% of core checks completed with no failures so far.`,
    coveragePercent: breakdown.coveragePercent,
    score: breakdown.score,
  };
}
