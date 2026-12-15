import { UserError } from "./user-error";

export function missingModulesWithoutAutoTagging(): UserError {
	return new UserError("SH-007", "sheriff.config.ts must have either modules or autoTagging set to true");
}
