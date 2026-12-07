import { unwrapAwaitedExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

export interface StepValue {
	/** The identifier or pattern the value is stored in, if any. */
	assigned: ESTree.Node | null;
	value: ESTree.Expression;
}

/**
 * The values a step evaluates at its top level: an expression statement, the
 * right-hand side of `=`, or each declarator's initializer.
 */
export function stepValues(step: ESTree.Node): StepValue[] {
	if (step.type === "VariableDeclaration") {
		return step.declarations.flatMap((declarator) => declaredValue(declarator));
	}

	if (step.type === "ExpressionStatement") {
		return [expressionValue(step.expression)];
	}

	const arrow = step.parent;
	if (arrow?.type === "ArrowFunctionExpression" && arrow.body === step && arrow.body.type !== "BlockStatement") {
		return [expressionValue(arrow.body)];
	}

	return [];
}

function declaredValue(declarator: ESTree.VariableDeclarator): StepValue[] {
	if (declarator.init === null) {
		return [];
	}

	return [{ assigned: declarator.id, value: declarator.init }];
}

function expressionValue(expression: ESTree.Expression): StepValue {
	const unwrapped = unwrapAwaitedExpression(expression);
	if (unwrapped.type === "AssignmentExpression" && unwrapped.operator === "=") {
		return { assigned: unwrapped.left, value: unwrapped.right };
	}

	return { assigned: null, value: unwrapped };
}
