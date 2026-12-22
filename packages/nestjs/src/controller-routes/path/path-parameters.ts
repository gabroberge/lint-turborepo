const ESCAPED_CHARACTER = /\\./gu;
const INNERMOST_GROUP = /\([^()]*\)/gu;
const NAMED = /[:*](?:"([^"]+)"|([$\p{ID_Continue}]+))/gu;
const UNNAMED_SEGMENT = /(?:^|\/)(?:\(|\+(?:\/|$))/u;
const UNNAMED_WILDCARD = /\*(?![$"\p{ID_Continue}])/u;

export interface PathParameters {
	/** The parameters and wildcards the path names, in path order. */
	names: string[];
	/**
	 * Whether the path also has a wildcard without a name (`*`, `(.*)`, `+`),
	 * which gets a name that depends on the HTTP adapter.
	 */
	unnamed: boolean;
}

/**
 * The parameters a route path declares: `:id`, `:id?`, `:id(\d+)`, `{:id}`,
 * `:"quoted-name"`, several in one segment (`:from-:to`), and the named
 * wildcards `*splat` and `{*splat}`. The pattern of a parameter is not read
 * for names.
 */
export function pathParameters(path: string): PathParameters {
	const unescaped = path.replaceAll(ESCAPED_CHARACTER, "");
	const withoutPatterns = withoutGroups(unescaped);

	const names = [...withoutPatterns.matchAll(NAMED)].flatMap((match) => {
		const name = match[1] ?? match[2];
		if (name === undefined) {
			return [];
		}

		return [name];
	});

	return {
		names,
		unnamed: UNNAMED_SEGMENT.test(unescaped) || UNNAMED_WILDCARD.test(withoutPatterns)
	};
}

function withoutGroups(path: string): string {
	let remaining = path;
	let stripped = remaining.replaceAll(INNERMOST_GROUP, "");

	while (stripped !== remaining) {
		remaining = stripped;
		stripped = remaining.replaceAll(INNERMOST_GROUP, "");
	}

	return remaining;
}
