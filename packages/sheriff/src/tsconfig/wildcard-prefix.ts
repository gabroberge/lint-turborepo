/** The prefix of a wildcard alias, `@app` for `@app/*`, or `undefined` for an exact alias. */
export function wildcardPrefix(alias: string): string | undefined {
	if (alias.endsWith("/*")) {
		return alias.slice(0, -2);
	}

	return undefined;
}
