import type { AST } from "@angular/compiler";
import { NonNullAssert, ParenthesizedExpression } from "@angular/compiler";

import { isUnsafeAny } from "../../../unsafe-any";
import type { TemplateContext } from "../../../workspace";
import type { MemberRead } from "../template/member-read";
import { isMemberRead } from "../template/member-read";
import { templateMembers } from "../template/template-members";
import { memberSpan } from "./member-span";
import type { UnsafeMember } from "./unsafe-member";

/**
 * The members that the nodes of a template context read from a value typed
 * `any`. Of a chain of such members, as `payload.user.name`, only the first
 * is unsafe: the others read from what it gave.
 */
export function unsafeMembers(context: TemplateContext): UnsafeMember[] {
	return templateMembers(context.nodes)
		.filter((read) => readsFromUnsafeAny(context, read) && !continuesChain(context, read))
		.map((read) => ({ name: nameOf(read), span: memberSpan(read) }));
}

/** Whether the receiver of the read is itself a member read from a value typed `any`. */
function continuesChain(context: TemplateContext, read: MemberRead): boolean {
	const receiver = unwrapped(read.receiver);

	return isMemberRead(receiver) && readsFromUnsafeAny(context, receiver);
}

function nameOf(read: MemberRead): string | null {
	if ("name" in read) {
		return read.name;
	}

	return null;
}

function readsFromUnsafeAny(context: TemplateContext, read: MemberRead): boolean {
	return isUnsafeAny(context, read.receiver);
}

function unwrapped(expression: AST): AST {
	if (expression instanceof NonNullAssert || expression instanceof ParenthesizedExpression) {
		return unwrapped(expression.expression);
	}

	return expression;
}
