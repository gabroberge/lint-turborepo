import { UserError } from "./user-error";

export function existingTagPlaceholder(placeholder: string): UserError {
	return new UserError("SH-005", `placeholder for value "${placeholder}" does already exist`);
}
