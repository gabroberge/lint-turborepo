/** Sheriff's message for a forbidden dependency, with module paths relative to the project root. */
export function dependencyMessage(
	rootDirectory: string,
	fromModule: string,
	toModule: string,
	fromTag: string,
	toTags: readonly string[]
): string {
	const from = fromModule.slice(rootDirectory.length);
	const to = toModule.slice(rootDirectory.length);

	return `module ${from} cannot access ${to}. Tag ${fromTag} has no clearance for tags ${toTags.join(", ")}`;
}
