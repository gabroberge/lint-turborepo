import { UserError } from "./user-error";

export function noAssignedTag(moduleDirectory: string): UserError {
	return new UserError("SH-003", `No assigned Tag for '${moduleDirectory}' in sheriff.config.ts`);
}
