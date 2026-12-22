/** The strings joined in order, or `null` when any of them is unknown. */
export function concatenatedString(parts: readonly (string | null)[]): string | null {
	const known: string[] = [];

	for (const part of parts) {
		if (part === null) {
			return null;
		}

		known.push(part);
	}

	return known.join("");
}
