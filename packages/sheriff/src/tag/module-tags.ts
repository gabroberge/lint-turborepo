import type { MatcherContext, TagConfigValue } from "../config";
import { replacePlaceholders } from "./replace-placeholders";
import { tagValues } from "./tag-values";

/** The tags of the module in `moduleDirectory`, from the `modules` value that matched its path. */
export function moduleTags(
	value: TagConfigValue,
	placeholders: Readonly<Record<string, string>>,
	context: MatcherContext,
	moduleDirectory: string
): string[] {
	return tagValues(value, placeholders, context).map((tag) =>
		replacePlaceholders(tag, placeholders, moduleDirectory)
	);
}
