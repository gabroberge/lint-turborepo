import { UserError } from "./user-error";

export function tagWithoutValue(path: string): UserError {
	return new UserError("SH-004", `Tag configuration '/${path}' in sheriff.config.ts has no value`);
}
