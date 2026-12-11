import { nonComputedMemberName } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

export interface FactoryMember {
	name: "each" | "for";
	object: ESTree.Expression;
	rangeEnd: number;
}

/**
 * A non-computed `.each` / `.for` member. Optional and computed access are
 * not an equivalent factory.
 */
export function factoryMember(node: ESTree.Node): FactoryMember | null {
	if (node.type !== "MemberExpression" || node.optional) {
		return null;
	}

	const name = nonComputedMemberName(node);
	if (name !== "each" && name !== "for") {
		return null;
	}

	return {
		name,
		object: node.object,
		rangeEnd: node.range[1]
	};
}
