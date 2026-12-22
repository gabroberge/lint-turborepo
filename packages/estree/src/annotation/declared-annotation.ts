import type { ESTree, SourceCode } from "@oxlint/plugins";

import { classMemberName } from "../name/class-member-name";
import { instanceClass } from "../scope/instance-class";
import { fieldAnnotation } from "./field-annotation";
import { variableAnnotation } from "./variable-annotation";

/**
 * The type annotation written where `expression` is declared: on the
 * variable or parameter a name refers to, or, for `this.name`, on the field
 * of the class whose instance `this` is, a parameter property included.
 * `null` for any other expression, for a declaration without an annotation,
 * and for a member of anything but `this`. Wrappers are not stripped.
 *
 * Resolves names in scope: call it while visiting.
 */
export function declaredAnnotation(sourceCode: SourceCode, expression: ESTree.Expression): ESTree.TSType | null {
	if (expression.type === "Identifier") {
		return variableAnnotation(sourceCode, expression);
	}

	if (expression.type !== "MemberExpression" || expression.object.type !== "ThisExpression") {
		return null;
	}

	const owner = instanceClass(expression.object);
	const name = classMemberName(expression);
	if (owner === null || name === null) {
		return null;
	}

	return fieldAnnotation(owner, name);
}
