import { unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

export interface StaticTitle {
	literal: TitleLiteral;
	value: string;
}

export type TitleLiteral = ESTree.StringLiteral | ESTree.TemplateLiteral;

export function staticTitle(expression: ESTree.CallExpression["arguments"][number] | undefined): StaticTitle | null {
	if (expression === undefined || expression.type === "SpreadElement") {
		return null;
	}

	const unwrapped = unwrapExpression(expression);
	if (unwrapped.type === "Literal" && typeof unwrapped.value === "string") {
		return { literal: unwrapped, value: unwrapped.value };
	}

	if (unwrapped.type !== "TemplateLiteral" || unwrapped.expressions.length > 0 || unwrapped.quasis.length !== 1) {
		return null;
	}

	const cooked = unwrapped.quasis[0]?.value.cooked;
	if (typeof cooked !== "string") {
		return null;
	}

	return { literal: unwrapped, value: cooked };
}
