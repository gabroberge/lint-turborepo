import { UserError } from "./user-error";

export function tsExtendsResolution(tsConfigPath: string, extendsPath: string): UserError {
	return new UserError(
		"SH-010",
		`Cannot resolve path ${extendsPath} of "extends" property in ${tsConfigPath}. Please verify that the path exists.`
	);
}
