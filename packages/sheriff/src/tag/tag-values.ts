import { asArray } from "@gabroberge/oxlint-estree";

import type { MatcherContext, TagConfigValue } from "../config";

/** The tags a `modules` value gives, calling a tag function with the placeholders and the matched segment. */
export function tagValues(
	value: TagConfigValue,
	placeholders: Readonly<Record<string, string>>,
	context: MatcherContext
): readonly string[] {
	if (typeof value === "function") {
		return asArray(value(placeholders, context));
	}

	return asArray(value);
}
