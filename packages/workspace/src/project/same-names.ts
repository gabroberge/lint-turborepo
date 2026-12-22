/** Whether the two lists hold the same names in the same order. */
export function sameNames(names: readonly string[], others: readonly string[]): boolean {
	return names.length === others.length && names.every((name, index) => name === others[index]);
}
