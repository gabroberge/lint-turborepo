import type { ESTree, SourceCode } from "@oxlint/plugins";

import { factoryMethod } from "../../../application-bootstrap";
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
	const method = factoryMethod(sourceCode, call);

	return compilesTestingModule(sourceCode, call) || (method !== null && FACTORY_METHODS.has(method));
}
