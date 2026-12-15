import type { ModuleConfig } from "../config";
import { tagWithoutValue } from "../error";
import { isTagValue } from "./is-tag-value";
import { matchMatcher } from "./match-matcher";
import { moduleTags } from "./module-tags";

/**
 * The tags the first entry of `config` matching all of `segments` gives, descending into nested entries, or
 * `undefined` when none matches.
 *
 * `configPath` is the chain of keys above `config`, for the error message; at the top, each key starts from fresh
 * placeholders, as in Sheriff.
 */
export function tagsFromConfig(
	segments: readonly string[],
	config: ModuleConfig,
	inherited: Record<string, string>,
	moduleDirectory: string,
	configPath: readonly string[]
): string[] | undefined {
	let placeholders = inherited;

	for (const [matcher, value] of Object.entries(config)) {
		if (configPath.length === 0) {
			placeholders = {};
		}

		const beforeMatch = { ...placeholders };
		const { context, matches, span } = matchMatcher(matcher, segments, placeholders);

		if (!matches) {
			continue;
		}

		const rest = segments.slice(span);

		if (rest.length === 0) {
			if (!isTagValue(value)) {
				throw tagWithoutValue([...configPath, matcher].join("/"));
			}

			return moduleTags(value, placeholders, context, moduleDirectory);
		}

		// A tag value on a matched prefix: the module is nested deeper, so another key has to match the full path.
		if (isTagValue(value)) {
			placeholders = beforeMatch;
			continue;
		}

		return tagsFromConfig(rest, value, placeholders, moduleDirectory, [...configPath, matcher]);
	}

	return undefined;
}
