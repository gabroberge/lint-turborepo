import { nonComputedMemberName } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { TEST_MODIFIERS } from "./test-modifiers";

export interface TestCalleeChain {
	base: ESTree.Node;
	modifiers: string[];
}

/**
 * The callee of a test or suite call split into the node it starts from and
 * its recognized modifiers, outermost first: `it.skip.each(table)` gives `it`
 * and `["each", "skip"]`. The walk goes through optional chaining, calls, and
 * tagged templates, and stops at the first member that is not a modifier.
 */
export function testCalleeChain(callee: ESTree.Node): TestCalleeChain {
	const modifiers: string[] = [];
	let current = callee;

	for (;;) {
		if (current.type === "ChainExpression") {
			current = current.expression;
			continue;
		}

		if (current.type === "CallExpression") {
			current = current.callee;
			continue;
		}

		if (current.type === "TaggedTemplateExpression") {
			current = current.tag;
			continue;
		}

		if (current.type !== "MemberExpression") {
			return { base: current, modifiers };
		}

		const modifier = nonComputedMemberName(current);
		if (modifier === null || !TEST_MODIFIERS.has(modifier)) {
			return { base: current, modifiers };
		}

		modifiers.push(modifier);
		current = current.object;
	}
}
