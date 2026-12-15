import { UserError } from "./user-error";

export function invalidPath(pathAlias: string, path: string): UserError {
	return new UserError(
		"SH-001",
		`invalid path mapping detected: ${pathAlias}: ${path}. Please verify that the path exists.`
	);
}
