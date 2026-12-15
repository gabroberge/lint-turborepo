import { UserError } from "./user-error";

export function taggingAndModules(): UserError {
	return new UserError("SH-008", "sheriff.config.ts contains both tagging and modules. Use only modules.");
}
