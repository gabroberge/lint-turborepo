/** `path` below `prefix`, or `path` alone at the top. */
export function joinPattern(prefix: string, path: string): string {
	if (prefix === "") {
		return path;
	}

	return `${prefix}/${path}`;
}
