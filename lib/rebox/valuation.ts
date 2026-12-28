export type ValuationCondition = "flawless" | "good" | "fair" | "cracked";

const CONDITION_MULTIPLIERS: Record<ValuationCondition, number> = {
  flawless: 1.0,
  good: 0.85,
  fair: 0.65,
  cracked: 0.35,
};

export interface ValuationInput {
  baseMarketPriceNGN: number;
  condition: ValuationCondition;
  batteryHealthPercent?: number;
  hasVerifiedPassport?: boolean;
}

export interface ValuationOutput {
  lowNGN: number;
  midNGN: number;
  highNGN: number;
  adjustments: string[];
}

function roundToNearestThousand(value: number) {
  return Math.round(value / 1000) * 1000;
}

export function estimateDeviceValue(input: ValuationInput): ValuationOutput {
  let value =
    input.baseMarketPriceNGN * CONDITION_MULTIPLIERS[input.condition];
  const adjustments: string[] = [
    `Condition (${input.condition}): ${Math.round(CONDITION_MULTIPLIERS[input.condition] * 100)}% of base`,
  ];

  if (typeof input.batteryHealthPercent === "number") {
    if (input.batteryHealthPercent < 80) {
      value *= 0.92;
      adjustments.push("Battery < 80%: -8%");
    } else if (input.batteryHealthPercent >= 90) {
      value *= 1.03;
      adjustments.push("Battery >= 90%: +3%");
    }
  }

  if (input.hasVerifiedPassport) {
    value *= 1.04;
    adjustments.push("Rebox Verified Passport: +4% trust premium");
  }

  return {
    lowNGN: roundToNearestThousand(value * 0.94),
    midNGN: roundToNearestThousand(value),
    highNGN: roundToNearestThousand(value * 1.05),
    adjustments,
  };
}
