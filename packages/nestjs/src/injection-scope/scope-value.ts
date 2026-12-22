import { importedValue, staticMemberName, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { NEST_COMMON } from "../nest-decorator";
import type { InjectionScope } from "./injection-scope";

const SCOPE_MEMBERS: ReadonlyMap<string, InjectionScope> = new Map([
	["DEFAULT", "default"],
	["REQUEST", "request"],
	["TRANSIENT", "transient"]
]);

/**
 * The scope an expression names: a member of the `Scope` enum bound to a
 * value import from `@nestjs/common`, `Scope.REQUEST` or `nest.Scope.REQUEST`.
 * `unknown` for anything else, a variable or the number behind a member
 * included.
 */
export function scopeValue(sourceCode: SourceCode, expression: ESTree.Expression): InjectionScope {
	const member = unwrapExpression(expression);
	if (member.type !== "MemberExpression") {
		return "unknown";
	}

	const imported = importedValue(sourceCode, unwrapExpression(member.object));
	if (imported?.source !== NEST_COMMON || imported.name !== "Scope") {
		return "unknown";
	}

	const name = staticMemberName(member);
	if (name === null) {
		return "unknown";
	}

	return SCOPE_MEMBERS.get(name) ?? "unknown";
}
