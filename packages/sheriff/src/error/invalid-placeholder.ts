import { UserError } from "./user-error";

export function invalidPlaceholder(placeholder: string, moduleDirectory: string): UserError {
	return new UserError(
		"SH-006",
		`cannot find a placeholder for "${placeholder}" in tag configuration. Module: ${moduleDirectory}`
	);
}
