import type { TypeScript } from "@gabroberge/typescript-ast";
import { importedValue, unwrapExpression } from "@gabroberge/typescript-ast";
import type { Expression, TypeChecker } from "typescript";

import { NEST_COMMON } from "../nest-decorator";
import type { InjectionScope } from "./injection-scope";
import { memberScope } from "./member-scope";

/**
 * The scope an expression of a TypeScript program names, the counterpart of
 * `scopeValue`: a member of the `Scope` enum bound to a value import from
 * `@nestjs/common`. `unknown` for anything else.
 */
export function typedScopeValue(ts: TypeScript, checker: TypeChecker, expression: Expression): InjectionScope {
	const member = unwrapExpression(ts, expression);
	if (!ts.isPropertyAccessExpression(member) && !ts.isElementAccessExpression(member)) {
		return "unknown";
	}

	const imported = importedValue(ts, checker, unwrapExpression(ts, member.expression));
	if (imported?.source !== NEST_COMMON || imported.name !== "Scope") {
		return "unknown";
	}

	if (ts.isPropertyAccessExpression(member)) {
		return memberScope(member.name.text);
	}

	const key = unwrapExpression(ts, member.argumentExpression);
	if (!ts.isStringLiteral(key)) {
		return "unknown";
	}

	return memberScope(key.text);
}
