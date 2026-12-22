import type { Evidence } from "../evidence/evidence";

/** Which size protection the rule requires: any of the two, or the reception limit only. */
export type SizeLimit = "any" | "reception";

type MissingSizeProtection = "noReceptionLimit" | "noSizeLimit" | "sizeValidatedAfterReception";

/**
 * The message for the size protection an uploaded file lacks, or `null`.
 * Nothing is missing unless the reception limit is `absent`: one that may be
 * there counts. Then:
 * - `any`: `noSizeLimit` when the size validation is `absent` too;
 * - `reception`: `sizeValidatedAfterReception` when a size validator is
 *   declared, which is not a reception limit, else `noReceptionLimit`.
 */
export function missingSizeProtection(
	validation: Evidence,
	reception: Evidence,
	sizeLimit: SizeLimit
): MissingSizeProtection | null {
	if (reception !== "absent") {
		return null;
	}

	if (sizeLimit === "any") {
		return missingAnyLimit(validation);
	}

	if (validation === "declared") {
		return "sizeValidatedAfterReception";
	}

	return "noReceptionLimit";
}

function missingAnyLimit(validation: Evidence): MissingSizeProtection | null {
	if (validation !== "absent") {
		return null;
	}

	return "noSizeLimit";
}
