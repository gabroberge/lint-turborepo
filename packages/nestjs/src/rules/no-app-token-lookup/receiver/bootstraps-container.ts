import { callsInChain, importedValue, nonComputedMemberName, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

interface CalledMethod {
	name: string;
	owner: ESTree.Expression;
}

const FACTORY_METHODS = new Set(["create", "createApplicationContext", "createMicroservice"]);

/**
 * Whether a call builds a Nest container from the framework's entry points:
 * `NestFactory.create()`, `.createApplicationContext()` or
 * `.createMicroservice()`, bound to `@nestjs/core`, or `.compile()` at the
 * end of a chain that starts with `Test.createTestingModule()`, bound to
 * `@nestjs/testing`.
 *
 * Resolves names in scope: call it while visiting.
 */
export function bootstrapsContainer(sourceCode: SourceCode, call: ESTree.CallExpression): boolean {
	const method = calledMethod(call);
	if (method === null) {
		return false;
	}

	if (method.name === "compile") {
		return startsTestingModule(sourceCode, method.owner);
	}

	return FACTORY_METHODS.has(method.name) && isNestExport(sourceCode, method.owner, "@nestjs/core", "NestFactory");
}

function calledMethod(call: ESTree.CallExpression): CalledMethod | null {
	const callee = unwrapExpression(call.callee);
	if (callee.type !== "MemberExpression") {
		return null;
	}

	const name = nonComputedMemberName(callee);
	if (name === null) {
		return null;
	}

	return { name, owner: callee.object };
}

function isNestExport(sourceCode: SourceCode, expression: ESTree.Expression, source: string, name: string): boolean {
	const imported = importedValue(sourceCode, unwrapExpression(expression));

	return imported?.source === source && imported.name === name;
}

function startsTestingModule(sourceCode: SourceCode, builder: ESTree.Expression): boolean {
	const first = callsInChain(builder).at(-1);
	if (first === undefined) {
		return false;
	}

	const method = calledMethod(first);

	return method?.name === "createTestingModule" && isNestExport(sourceCode, method.owner, "@nestjs/testing", "Test");
}
