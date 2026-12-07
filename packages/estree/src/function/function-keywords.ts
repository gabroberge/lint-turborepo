import type { FunctionNode } from "./function-node";

/**
 * The keywords that open a function, up to its name or parameters, for
 * writing it again: `async ` for an arrow, and `async function* ` with the
 * parts that apply for a function. Type parameters are not included.
 */
export function functionKeywords(fn: FunctionNode): string {
	let keywords = "";
	if (fn.async) {
		keywords = "async ";
	}

	if (fn.type === "ArrowFunctionExpression") {
		return keywords;
	}

	if (fn.generator) {
		return `${keywords}function* `;
	}

	return `${keywords}function `;
}
