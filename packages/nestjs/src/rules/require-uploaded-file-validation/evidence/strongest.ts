import type { Evidence } from "./evidence";

const BY_STRENGTH: readonly Evidence[] = ["declared", "configured", "unknown"];

/**
 * What several sources show together about one protection: `declared` when
 * one declares it, else `configured`, else `unknown`, and `absent` only when
 * every source is, or when there is none.
 */
export function strongest(evidences: readonly Evidence[]): Evidence {
	return BY_STRENGTH.find((evidence) => evidences.includes(evidence)) ?? "absent";
}
