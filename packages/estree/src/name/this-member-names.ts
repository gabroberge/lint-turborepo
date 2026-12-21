import type { ESTree } from "@oxlint/plugins";

import { rebindsThis } from "../function/rebinds-this";
import { traverse } from "../traverse/traverse";
import { classMemberName } from "./class-member-name";

/**
 * The class members `node` reads through `this`, such as `this.value` or
 * `this.#value`, named as `classMemberName` names them. A nested `function`
 * or class body has its own `this`, so its reads are left out. An arrow
 * function, and a nested class's superclass, share `this`, so their reads
 * count. A computed access has no name.
 */
export function thisMemberNames(node: ESTree.Node): Set<string> {
	const names = new Set<string>();

	traverse(node, (child) => {
		if (child !== node && rebindsThis(child)) {
			return "skip";
		}

		if (child.type !== "MemberExpression" || child.object.type !== "ThisExpression") {
			return undefined;
		}

		const name = classMemberName(child);
		if (name !== null) {
			names.add(name);
		}

		return undefined;
	});

	return names;
}
