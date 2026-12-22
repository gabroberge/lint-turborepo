const NAMED = /([:*])(?:"[^"]+"|[$\p{ID_Continue}]+)/gu;
const PATTERN_SYNTAX = /[(\\]/u;
const SEPARATOR = "/";

/**
 * A string two route paths share when they match the same requests: the path
 * without its leading, trailing and repeated slashes, and without the names
 * of its parameters and wildcards, which take no part in matching. `:id` and
 * `:userId` are the same, `:id` and `:id?` are not.
 *
 * A path with a pattern or an escape keeps its names, since a colon or a star
 * inside it is not a name.
 */
export function pathIdentity(path: string): string {
	const normalized = path
		.split(SEPARATOR)
		.filter((segment) => segment !== "")
		.join(SEPARATOR);

	if (PATTERN_SYNTAX.test(normalized)) {
		return normalized;
	}

	return normalized.replaceAll(NAMED, "$1");
}
