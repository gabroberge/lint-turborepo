import { UserError } from "./user-error";

export function collidingEncapsulationSettings(): UserError {
	return new UserError(
		"SH-009",
		"sheriff.config.ts contains both encapsulatedFolderNameForBarrelLess and encapsulationPatternForBarrellLess. Use encapsulationPatternForBarrellLess."
	);
}
