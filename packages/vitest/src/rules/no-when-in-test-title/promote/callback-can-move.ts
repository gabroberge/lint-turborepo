import type { FunctionNode } from "@gabroberge/oxlint-estree";
import { containsNodeType } from "@gabroberge/oxlint-estree";

import { hasComment } from "../source/has-comment";

type Parameter = FunctionNode["params"][number];

/**
 * Whether this callback can be rewritten as the inner `it` / `test` when the
 * dataset moves to `describe`. Comments in the header, `this`, defaults,
 * decorators, generators, type syntax, and a `.for` rest parameter refuse.
 */
export function callbackCanMove(callback: FunctionNode, source: string, factoryName: "each" | "for"): boolean {
	if (callback.body === null || callback.typeParameters != null || callback.returnType != null) {
		return false;
	}

	if (callback.type === "FunctionExpression" && callback.generator) {
		return false;
	}

	if (signatureHasComment(callback, callback.body.range[0], source)) {
		return false;
	}

	return callback.params.every((param) => parameterCanMove(param, factoryName));
}

function parameterCanMove(param: Parameter, factoryName: "each" | "for"): boolean {
	if (param.type === "TSParameterProperty") {
		return false;
	}

	if (param.type === "Identifier" && param.name === "this") {
		return false;
	}

	if (factoryName === "for" && param.type === "RestElement") {
		return false;
	}

	if (containsNodeType(param, "AssignmentPattern")) {
		return false;
	}

	return !("decorators" in param && Array.isArray(param.decorators) && param.decorators.length > 0);
}

/**
 * The parameter list is rewritten, so a comment around it would be lost: before
 * the first parameter, after the last one, or anywhere in an empty list.
 */
function signatureHasComment(callback: FunctionNode, bodyStart: number, source: string): boolean {
	const first = callback.params.at(0);
	if (first === undefined) {
		return hasComment(source.slice(callback.range[0], bodyStart));
	}

	const last = callback.params.at(-1);
	if (last === undefined) {
		return hasComment(source.slice(callback.range[0], bodyStart));
	}

	return (
		hasComment(source.slice(callback.range[0], first.range[0])) ||
		hasComment(source.slice(last.range[1], bodyStart))
	);
}
