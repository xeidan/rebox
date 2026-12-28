import type { DiagnosticCheck } from "./diagnostics";

export interface ScoreBreakdown {
  score: number | null; // null if nothing has been checked yet
  checkedWeight: number;
  totalWeight: number;
  coveragePercent: number;
  passedCount: number;
  failedCount: number;
  notCheckedCount: number;
  isComplete: boolean;
}

export function calculateTransparentScore(
  checks: DiagnosticCheck[],
): ScoreBreakdown {
  const totalWeight = checks.reduce((sum, c) => sum + c.weight, 0);
  const checked = checks.filter(
    (c) => c.status === "pass" || c.status === "fail",
  );
  const checkedWeight = checked.reduce((sum, c) => sum + c.weight, 0);
  const passedWeight = checked
    .filter((c) => c.status === "pass")
    .reduce((sum, c) => sum + c.weight, 0);

  const passedCount = checks.filter((c) => c.status === "pass").length;
  const failedCount = checks.filter((c) => c.status === "fail").length;
  const notCheckedCount = checks.filter(
    (c) => c.status === "not_checked" || c.status === "unavailable",
  ).length;

  const coveragePercent =
    totalWeight > 0 ? Math.round((checkedWeight / totalWeight) * 100) : 0;

  return {
    score:
      checkedWeight > 0
        ? Math.round((passedWeight / checkedWeight) * 100)
        : null,
    checkedWeight,
    totalWeight,
    coveragePercent,
    passedCount,
    failedCount,
    notCheckedCount,
    isComplete: checkedWeight === totalWeight && totalWeight > 0,
  };
}
