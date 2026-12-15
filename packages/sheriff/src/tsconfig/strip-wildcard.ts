/** `target` without a trailing `/*`. */
export function stripWildcard(target: string): string {
	if (target.endsWith("/*")) {
		return target.slice(0, -2);
	}

	return target;
}
