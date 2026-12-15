/** The extensions in lower case, each once. */
export function normalizedExtensions(extensions: readonly string[]): string[] {
	return [...new Set(extensions.map((extension) => extension.toLowerCase()))];
}
