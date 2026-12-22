import { staticString, staticStringElements, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

/** A declared version: its values, or that it is not written as string literals. */
export type RouteVersion = { kind: "resolved"; values: string[] } | { kind: "unresolved" };

/**
 * The version a `@Version` argument or a `version` option declares. Resolved
 * for a string literal or an array of them, unresolved for anything else,
 * such as `VERSION_NEUTRAL`, a constant, or a missing argument.
 */
export function routeVersion(argument: ESTree.Argument | undefined): RouteVersion {
	if (argument === undefined || argument.type === "SpreadElement") {
		return { kind: "unresolved" };
	}

	const expression = unwrapExpression(argument);
	if (expression.type === "ArrayExpression") {
		const elements = staticStringElements(expression);
		if (elements === null) {
			return { kind: "unresolved" };
		}

		return { kind: "resolved", values: elements.map((element) => element.value) };
	}

	const value = staticString(expression);
	if (value === null) {
		return { kind: "unresolved" };
	}

	return { kind: "resolved", values: [value] };
}
