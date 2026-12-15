import { UserError } from "./user-error";

export function noDependencyRuleForTag(tag: string): UserError {
	return new UserError("SH-002", `No dependency rule for tag '${tag}' found in sheriff.config.ts`);
}
