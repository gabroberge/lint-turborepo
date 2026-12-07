import type { ESTree } from "@oxlint/plugins";

import { instantiatedClassName } from "./instantiated-class-name";

export function isAllowedClass(expression: ESTree.NewExpression, allowedClasses: ReadonlySet<string>): boolean {
	const name = instantiatedClassName(expression.callee);
	if (name === null) {
		return false;
	}

	return allowedClasses.has(name);
}
