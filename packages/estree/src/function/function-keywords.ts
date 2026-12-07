import type { FunctionNode } from "./function-node";

/**
 * The keywords that open a function, up to its name or parameters, for
 * writing it again: `async ` for an arrow, and `async function* ` with the
 * parts that apply for a function. Type parameters are not included.
 */
export function functionKeywords(fn: FunctionNode): string {
	if (fn.type === "ArrowFunctionExpression") {
		if (fn.async) {
			return "async ";
		}

		return "";
	}

	if (fn.async && fn.generator) {
		return "async function* ";
	}

	if (fn.async) {
		return "async function ";
	}

	if (fn.generator) {
		return "function* ";
	}

	return "function ";
}
