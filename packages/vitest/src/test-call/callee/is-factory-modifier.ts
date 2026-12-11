import { nonComputedMemberName } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { FACTORY_MODIFIERS } from "./factory-modifiers";

export function isFactoryModifier(callee: ESTree.Node): boolean {
	if (callee.type !== "MemberExpression") {
		return false;
	}

	const modifier = nonComputedMemberName(callee);

	return modifier !== null && FACTORY_MODIFIERS.has(modifier);
}
