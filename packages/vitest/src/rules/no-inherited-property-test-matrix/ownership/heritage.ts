import type { TypeScript } from "@gabroberge/typescript-ast";
import { unwrapExpression } from "@gabroberge/typescript-ast";
import type { ClassLikeDeclaration } from "typescript";

export type Heritage = { kind: "name"; name: string } | { kind: "none" } | { kind: "uncertain" };

/**
 * The class named by `extends`, when heritage is a single identifier.
 * Mixins, mapped types, and other dynamic heritage cannot be followed.
 */
export function heritageOf(ts: TypeScript, node: ClassLikeDeclaration): Heritage {
	const clause = node.heritageClauses?.find((heritage) => heritage.token === ts.SyntaxKind.ExtendsKeyword);
	if (!clause) {
		return { kind: "none" };
	}

	const extended = clause.types[0];
	if (clause.types.length !== 1 || extended === undefined) {
		return { kind: "uncertain" };
	}

	const expression = unwrapExpression(ts, extended.expression);
	if (!ts.isIdentifier(expression)) {
		return { kind: "uncertain" };
	}

	return { kind: "name", name: expression.text };
}
