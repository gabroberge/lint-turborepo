import { UserError } from "./user-error";

/** The text Sheriff reports for an error raised while checking a file with the rule named `ruleName`. */
export function errorMessage(ruleName: string, error: unknown): string {
	if (error instanceof UserError) {
		return `User Error: ${error.code} - ${error.message}`;
	}

	if (error instanceof Error) {
		return `${ruleName} (internal error): ${error.message}`;
	}

	return `${ruleName} (internal error): ${String(error)}`;
}
