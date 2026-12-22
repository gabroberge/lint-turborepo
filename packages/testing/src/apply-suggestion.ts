import type { Linter } from "eslint";

/**
 * `code` once the first suggestion of `message` is applied. Throws when the
 * message offers none, so that a missing suggestion cannot pass as unchanged
 * code.
 */
export function applySuggestion(code: string, message: Linter.LintMessage): string {
	const suggestion = message.suggestions?.at(0);
	if (suggestion === undefined) {
		throw new Error("applySuggestion: the message offers no suggestion");
	}

	const [start, end] = suggestion.fix.range;

	return code.slice(0, start) + suggestion.fix.text + code.slice(end);
}
