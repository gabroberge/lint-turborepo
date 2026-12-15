import { UserError } from "./user-error";

export function noEntryPointsFound(): UserError {
	return new UserError("SH-012", "No entryPoints defined in sheriff.config.ts.");
}
