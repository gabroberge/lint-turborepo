import { calledName, parentOf } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

export type Hook = "afterAll" | "afterEach" | "beforeAll" | "beforeEach";

/**
 * The setup or teardown hook whose call contains `node`, the innermost one,
 * found through `parent`: `beforeEach` for a node of the callback of
 * `beforeEach(…)`. `null` outside the four hooks, as in a test or at the top
 * of a suite.
 */
export function enclosingHook(node: ESTree.Node): Hook | null {
	let current = parentOf(node);

	while (current !== null) {
		const hook = hookOf(current);
		if (hook !== null) {
			return hook;
		}

		current = parentOf(current);
	}

	return null;
}

function hookOf(node: ESTree.Node): Hook | null {
	if (node.type !== "CallExpression") {
		return null;
	}

	const name = calledName(node);
	if (name === "afterAll" || name === "afterEach" || name === "beforeAll" || name === "beforeEach") {
		return name;
	}

	return null;
}
