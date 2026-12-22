import { constantInitializer, importedValue, nonComputedMemberName, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

/**
 * Whether a call compiles a testing module: `.compile()` on a builder that
 * `Test.createTestingModule()` started, `Test` bound to its import from
 * `@nestjs/testing`. The builder is the chain the call ends, with or without
 * overrides, or a `const` of the file that holds one.
 *
 * Resolves names in scope: call it while visiting.
 */
export function compilesTestingModule(sourceCode: SourceCode, call: ESTree.CallExpression): boolean {
	const callee = unwrapExpression(call.callee);
	if (callee.type !== "MemberExpression" || nonComputedMemberName(callee) !== "compile") {
		return false;
	}

	return isBuilder(sourceCode, callee.object);
}

function isBuilder(sourceCode: SourceCode, expression: ESTree.Expression): boolean {
	const node = unwrapExpression(expression);
	if (node.type === "Identifier") {
		const initializer = constantInitializer(sourceCode, node);

		return initializer !== null && isBuilder(sourceCode, initializer);
	}

	if (node.type !== "CallExpression") {
		return false;
	}

	const callee = unwrapExpression(node.callee);
	if (callee.type !== "MemberExpression") {
		return false;
	}

	if (nonComputedMemberName(callee) === "createTestingModule") {
		return isTest(sourceCode, callee.object);
	}

	return isBuilder(sourceCode, callee.object);
}

function isTest(sourceCode: SourceCode, expression: ESTree.Expression): boolean {
	const imported = importedValue(sourceCode, unwrapExpression(expression));

	return imported?.source === "@nestjs/testing" && imported.name === "Test";
}
