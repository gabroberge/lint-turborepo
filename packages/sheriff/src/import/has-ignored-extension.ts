/** Whether the extension of `moduleName`, compared in lower case, is one of `ignoredExtensions`. */
export function hasIgnoredExtension(moduleName: string, ignoredExtensions: readonly string[]): boolean {
	const extension = moduleName.split(".").pop()?.toLowerCase();

	return extension !== undefined && extension !== "" && ignoredExtensions.includes(extension);
}
