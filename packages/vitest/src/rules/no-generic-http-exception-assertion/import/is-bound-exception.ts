import { nonComputedMemberName } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import type { Binding } from "./collect-import";

export function isBoundException(expression: ESTree.Node, bindings: Map<string, Binding>): boolean {
	if (expression.type === "Identifier") {
		return bindings.get(expression.name)?.type === "exception";
	}

	if (expression.type !== "MemberExpression" || expression.object.type !== "Identifier") {
		return false;
	}

	const exceptionName = nonComputedMemberName(expression);
	if (exceptionName === null) {
		return false;
	}

	const namespace = bindings.get(expression.object.name);
	return namespace?.type === "namespace" && namespace.exceptionNames.has(exceptionName);
}
