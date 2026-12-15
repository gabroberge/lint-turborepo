import { UserError } from "./user-error";

export function collidingEntrySettings(): UserError {
	return new UserError("SH-011", "sheriff.config.ts contains both entryFile and entryPoints. Use only one of them.");
}
