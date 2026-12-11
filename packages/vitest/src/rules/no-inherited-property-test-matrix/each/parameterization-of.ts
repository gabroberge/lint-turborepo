import { expressionArgument, nonComputedMemberName } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

export interface Parameterization {
	modifier: "each" | "for";
	table: ESTree.Expression | null;
}

export function parameterizationOf(node: ESTree.CallExpression): Parameterization | null {
	let modifier: "each" | "for" | null = null;
	let table: ESTree.Expression | null = null;
	let current: ESTree.Node = node.callee;

	for (;;) {
		if (current.type === "ChainExpression") {
			current = current.expression;
			continue;
		}

		if (current.type === "CallExpression") {
			const callee: ESTree.Node = current.callee;

			if (callee.type === "MemberExpression") {
				const name = nonComputedMemberName(callee);
				if (name === "each" || name === "for") {
					modifier = name;
					table = expressionArgument(current.arguments[0]);
				}
			}

			current = callee;
			continue;
		}

		if (current.type === "TaggedTemplateExpression") {
			modifier ??= "each";
			table = null;
			current = current.tag;
			continue;
		}

		if (current.type === "MemberExpression" && nonComputedMemberName(current) !== null) {
			current = current.object;
			continue;
		}

		break;
	}

	if (modifier === null) {
		return null;
	}

	return { modifier, table };
}
