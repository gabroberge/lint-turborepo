import { unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { decoratorTarget } from "../../../decorator";
import type { Binding } from "../binding/binding";
import { isNamespaceDecorator } from "./is-namespace-decorator";

export function isManagedDecorator(decorator: ESTree.Decorator, bindings: ReadonlyMap<string, Binding>): boolean {
	const target = unwrapExpression(decoratorTarget(unwrapExpression(decorator.expression)));

	if (target.type === "Identifier") {
		return bindings.get(target.name)?.type === "decorator";
	}

	if (target.type === "MemberExpression") {
		return isNamespaceDecorator(target, bindings);
	}

	return false;
}
