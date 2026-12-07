import type { Context, ESTree } from "@oxlint/plugins";

import type { Binding } from "./binding/binding";
import { isManagedClass } from "./decorator/is-managed-class";
import { fieldInstantiation } from "./field/field-instantiation";
import { isAllowedClass } from "./field/is-allowed-class";

export function checkClass(
	context: Context,
	node: ESTree.Class,
	bindings: ReadonlyMap<string, Binding>,
	allowedClasses: ReadonlySet<string>
): void {
	if (!isManagedClass(node, bindings)) {
		return;
	}

	for (const element of node.body.body) {
		const instantiation = fieldInstantiation(element);
		if (instantiation === null || isAllowedClass(instantiation, allowedClasses)) {
			continue;
		}

		context.report({
			messageId: "manualInstantiation",
			node: instantiation
		});
	}
}
