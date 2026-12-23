import { importedValue, nonComputedMemberName, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

/**
 * The method of `NestFactory` a call calls, such as `create` or
 * `createMicroservice`, when `NestFactory` is bound to its value import from
 * `@nestjs/core`, aliased or read on a namespace import. `null` for any
 * other call, and for a computed method.
 *
 * Resolves names in scope: call it while visiting.
 */
export function factoryMethod(sourceCode: SourceCode, call: ESTree.CallExpression): string | null {
	const callee = unwrapExpression(call.callee);
	if (callee.type !== "MemberExpression") {
		return null;
	}

	const imported = importedValue(sourceCode, unwrapExpression(callee.object));
	if (imported?.source !== "@nestjs/core" || imported.name !== "NestFactory") {
		return null;
	}

	return nonComputedMemberName(callee);
}
