import { isInlineFunction, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { FunctionNode } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

/**
 * The functions a class declares as static members, in source order: its
 * static methods, and the functions written in place as the value of a
 * static property. Accessors are left out.
 */
export function staticFunctions(node: ESTree.Class): FunctionNode[] {
	return node.body.body.flatMap((member) => {
		const declared = staticFunction(member);
		if (declared === null) {
			return [];
		}

		return [declared];
	});
}

function staticFunction(member: ESTree.ClassElement): FunctionNode | null {
	if (member.type === "MethodDefinition" && member.static && member.kind === "method") {
		return member.value;
	}

	if (member.type !== "PropertyDefinition" || !member.static || member.value === null) {
		return null;
	}

	const value = unwrapExpression(member.value);
	if (!isInlineFunction(value)) {
		return null;
	}

	return value;
}
