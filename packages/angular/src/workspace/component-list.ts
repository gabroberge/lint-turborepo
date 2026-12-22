/** The names of the components as a diagnostic lists them: each in backticks, separated by commas. */
export function componentList(components: readonly string[]): string {
	return components.map((component) => `\`${component}\``).join(", ");
}
