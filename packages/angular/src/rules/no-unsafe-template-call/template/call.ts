import type { AST } from "@angular/compiler";
import { Call, SafeCall, TaggedTemplateLiteral } from "@angular/compiler";

/** A call of a value: `f()`, `f?.()` or a tagged template literal. */
export type CallExpression = Call | SafeCall | TaggedTemplateLiteral;

/** The expression that a call calls. */
export function calleeOf(call: CallExpression): AST {
	if (call instanceof TaggedTemplateLiteral) {
		return call.tag;
	}

	return call.receiver;
}

/** Whether the expression calls a value. */
export function isCallExpression(expression: AST): expression is CallExpression {
	return expression instanceof Call || expression instanceof SafeCall || expression instanceof TaggedTemplateLiteral;
}
