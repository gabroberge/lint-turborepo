import { importedValue, nonComputedMemberName, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { compilesTestingModule } from "../../../nest-test-module";

const FACTORY_METHODS = new Set(["create", "createApplicationContext", "createMicroservice"]);

/**
 * Whether a call builds a Nest container from the framework's entry points:
 * `NestFactory.create()`, `.createApplicationContext()` or
 * `.createMicroservice()`, bound to `@nestjs/core`, or the `.compile()` of a
 * testing module.
 *
 * Resolves names in scope: call it while visiting.
 */
export function bootstrapsContainer(sourceCode: SourceCode, call: ESTree.CallExpression): boolean {
	return compilesTestingModule(sourceCode, call) || callsNestFactory(sourceCode, call);
}

function callsNestFactory(sourceCode: SourceCode, call: ESTree.CallExpression): boolean {
	const callee = unwrapExpression(call.callee);
	if (callee.type !== "MemberExpression") {
		return false;
	}

	const method = nonComputedMemberName(callee);
	if (method === null || !FACTORY_METHODS.has(method)) {
		return false;
	}

	const imported = importedValue(sourceCode, unwrapExpression(callee.object));

	return imported?.source === "@nestjs/core" && imported.name === "NestFactory";
}
