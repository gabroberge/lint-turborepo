import { lineIndent } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { restOfLineIsCommentOrEmpty } from "./rest-of-line";

export interface StatementBounds {
	baseIndent: string;
	range: [number, number];
}

/**
 * The replaceable statement that is exactly this test call: leading indent
 * of the call's line, through an optional semicolon. Refuses a call that
 * shares its line with other code.
 */
export function statementBounds(source: string, testCall: ESTree.CallExpression): StatementBounds | null {
	const baseIndent = lineIndent(source, testCall);
	if (baseIndent === null) {
		return null;
	}

	let end = testCall.range[1];
	while (source[end] === " " || source[end] === "\t") {
		end++;
	}

	if (source[end] === ";") {
		end++;
	}

	if (!restOfLineIsCommentOrEmpty(source, end)) {
		return null;
	}

	return { baseIndent, range: [testCall.range[0], end] };
}
