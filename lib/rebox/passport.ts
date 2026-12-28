export type CheckStatus =
  | "verified"
  | "clear"
  | "flagged"
  | "not_checked"
  | "unavailable";

export type EvidenceCheck<T = string | boolean | number | null> = {
  label: string;
  value: T;
  status: CheckStatus;
  source?: string | null;
  checkedAt?: string | null;
  note?: string;
};

export type DevicePassportInput = {
  provider?: string | null;
  checkedAt?: string | null;
  brand: string;
  model: string;
  modelNumber?: string | null;
  tac?: string | null;
  category?: string | null;
  releaseYear?: number | null;
  storage?: string | null;
  region?: string | null;
  lastFour?: string | null;
  blacklistStatus?: "CLEAN" | "BLACKLISTED" | null;
  carrierLock?: boolean | null;
  batteryHealthPercent?: number | null;
  specifications?: Record<string, unknown> | null;
};

export type DevicePassport = {
  generatedAt: string;
  overallStatus: "clear_so_far" | "attention_needed" | "identification_only";
  identity: {
    brand: string;
    model: string;
    modelNumber: string | null;
    tac: string | null;
    category: string | null;
    releaseYear: number | null;
    storage: string | null;
    region: string | null;
    identifierHint: string | null;
  };
  security: {
    blacklist: EvidenceCheck<string | null>;
    carrierLock: EvidenceCheck<boolean | null>;
    activationLock: EvidenceCheck<null>;
  };
  hardware: {
    batteryHealth: EvidenceCheck<number | null>;
    physicalDiagnostics: EvidenceCheck<null>;
  };
  specifications: Record<string, unknown>;
  /** Safe, structured summary ready to pass into an LLM for plain-English explanation */
  aiContext: {
    factsOnly: string[];
    limitations: string[];
  };
};

export function buildDevicePassport(
  input: DevicePassportInput
): DevicePassport {
  const source = input.provider ?? "rebox_catalogue";
  const checkedAt = input.checkedAt ?? new Date().toISOString();

  const blacklistCheck: EvidenceCheck<string | null> =
    input.blacklistStatus === "CLEAN"
      ? {
          label: "Blacklist status",
          value: "CLEAN",
          status: "clear",
          source,
          checkedAt,
          note: "Provider returned no blacklist record at the time of check.",
        }
      : input.blacklistStatus === "BLACKLISTED"
        ? {
            label: "Blacklist status",
            value: "BLACKLISTED",
            status: "flagged",
            source,
            checkedAt,
            note: "Device has an active blacklist record reported by the provider.",
          }
        : {
            label: "Blacklist status",
            value: null,
            status: "not_checked",
            source: null,
            checkedAt: null,
            note: "Blacklist status has not been verified by an authoritative provider.",
          };

  const carrierLockCheck: EvidenceCheck<boolean | null> =
    input.carrierLock === false
      ? {
          label: "Carrier lock",
          value: false,
          status: "clear",
          source,
          checkedAt,
          note: "Device reported as unlocked.",
        }
      : input.carrierLock === true
        ? {
            label: "Carrier lock",
            value: true,
            status: "flagged",
            source,
            checkedAt,
            note: "Device reported as locked to a carrier.",
          }
        : {
            label: "Carrier lock",
            value: null,
            status: "not_checked",
            source: null,
            checkedAt: null,
            note: "Carrier lock status was not returned in this check.",
          };

  const overallStatus: DevicePassport["overallStatus"] =
    blacklistCheck.status === "flagged" || carrierLockCheck.status === "flagged"
      ? "attention_needed"
      : blacklistCheck.status === "clear" || carrierLockCheck.status === "clear"
        ? "clear_so_far"
        : "identification_only";

  const factsOnly: string[] = [
    `Identified device: ${input.brand} ${input.model}${input.releaseYear ? ` (${input.releaseYear})` : ""}.`,
  ];
  if (input.modelNumber) factsOnly.push(`Model number: ${input.modelNumber}.`);
  if (input.region) factsOnly.push(`Regional variant: ${input.region}.`);
  if (input.storage) factsOnly.push(`Storage: ${input.storage}.`);
  if (blacklistCheck.status !== "not_checked") {
    factsOnly.push(`Blacklist check (${source}): ${blacklistCheck.value}.`);
  }
  if (carrierLockCheck.status !== "not_checked") {
    factsOnly.push(
      `Carrier lock (${source}): ${carrierLockCheck.value ? "Locked" : "Unlocked"}.`
    );
  }

  const limitations: string[] = [];
  if (blacklistCheck.status === "not_checked") {
    limitations.push("Blacklist/stolen status has not been checked.");
  }
  if (carrierLockCheck.status === "not_checked") {
    limitations.push("Carrier/SIM lock status has not been checked.");
  }
  limitations.push("iCloud/Activation lock status was not checked.");
  if (input.batteryHealthPercent == null) {
    limitations.push("Battery health cannot be determined without physical diagnostics.");
  }

  return {
    generatedAt: checkedAt,
    overallStatus,
    identity: {
      brand: input.brand,
      model: input.model,
      modelNumber: input.modelNumber ?? null,
      tac: input.tac ?? null,
      category: input.category ?? null,
      releaseYear: input.releaseYear ?? null,
      storage: input.storage ?? null,
      region: input.region ?? null,
      identifierHint: input.lastFour ? `•••• ${input.lastFour}` : null,
    },
    security: {
      blacklist: blacklistCheck,
      carrierLock: carrierLockCheck,
      activationLock: {
        label: "Activation lock",
        value: null,
        status: "not_checked",
        note: "Requires a dedicated activation-lock lookup provider.",
      },
    },
    hardware: {
      batteryHealth: {
        label: "Battery health",
        value: input.batteryHealthPercent ?? null,
        status: input.batteryHealthPercent != null ? "verified" : "unavailable",
        note:
          input.batteryHealthPercent != null
            ? "Measured during physical inspection."
            : "Requires physical diagnostic access; cannot be determined from IMEI alone.",
      },
      physicalDiagnostics: {
        label: "Physical diagnostics",
        value: null,
        status: "not_checked",
        note: "Screen, cameras, speakers, and ports require in-person or guided checks.",
      },
    },
    specifications: input.specifications ?? {},
    aiContext: {
      factsOnly,
      limitations,
    },
  };
}
