import { lint } from "./lint";

/** `code` after one pass of the rule's fix, as oxlint applies it. */
export function fixOnce(code: string): string {
	const [message] = lint(code).messages.filter(
		(candidate) => candidate.ruleId === "typescript/prefer-top-level-type-imports"
	);
	if (message?.fix === undefined) {
		return code;
	}

	const [start, end] = message.fix.range;

	return code.slice(0, start) + message.fix.text + code.slice(end);
}
