import type { ESTree } from "@oxlint/plugins";

import { rebindsThis } from "../function/rebinds-this";
import { parentOf } from "../traverse/parent-of";

type Member = ESTree.AccessorProperty | ESTree.MethodDefinition | ESTree.PropertyDefinition;

/**
 * The class whose instance `node` is, where it is written: the class of the
 * instance method, constructor, accessor or field initializer that holds it,
 * through arrow functions. `null` in a static member, in a nested `function`,
 * in a decorator or a computed key, and outside a class.
 */
export function instanceClass(node: ESTree.ThisExpression): ESTree.Class | null {
	let child: ESTree.Node = node;
	let current = parentOf(node);

	while (current !== null) {
		if (isMember(current) && current.value === child) {
			return owningClass(current);
		}

		if (rebindsThis(current) && current.parent?.type !== "MethodDefinition") {
			return null;
		}

		child = current;
		current = parentOf(current);
	}

	return null;
}

function isMember(node: ESTree.Node): node is Member {
	return node.type === "MethodDefinition" || node.type === "PropertyDefinition" || node.type === "AccessorProperty";
}

function owningClass(member: Member): ESTree.Class | null {
	const owner = member.parent.parent;
	if (member.static || (owner?.type !== "ClassDeclaration" && owner?.type !== "ClassExpression")) {
		return null;
	}

	return owner;
}
