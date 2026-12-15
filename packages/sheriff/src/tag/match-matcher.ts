import type { MatcherContext } from "../config";
import { capturePlaceholders } from "./capture-placeholders";
import { placeholderNames } from "./placeholder-names";

export interface MatcherMatch {
	/** The segment handed to tag functions, with the groups of a regular expression matcher. */
	context: MatcherContext;
	matches: boolean;
	/** How many path segments the matcher covers. */
	span: number;
}

/**
 * Match a `modules` key against the start of `segments`.
 *
 * A `/regular expression/` key matches one whole segment. Any other key matches as many segments as it has, literally
 * or with `<placeholder>` captures written into `placeholders`.
 */
export function matchMatcher(
	matcher: string,
	segments: readonly string[],
	placeholders: Record<string, string>
): MatcherMatch {
	const [segment = ""] = segments;
	const context: MatcherContext = { segment };

	if (matcher.startsWith("/") && matcher.endsWith("/")) {
		const match = new RegExp(matcher.slice(1, -1)).exec(segment);

		if (match?.[0] !== segment) {
			return { context, matches: false, span: 1 };
		}

		context.regexMatch = match;

		return { context, matches: true, span: 1 };
	}

	const span = matcher.split("/").length;
	const pathFragment = segments.slice(0, span).join("/");
	let matches = span <= segments.length;

	// As in Sheriff, a placeholder matcher is evaluated even when the path is shorter than the matcher.
	if (placeholderNames(matcher).length > 0) {
		matches = capturePlaceholders(matcher, pathFragment, placeholders);
	} else if (matcher !== pathFragment) {
		matches = false;
	}

	return { context, matches, span };
}
