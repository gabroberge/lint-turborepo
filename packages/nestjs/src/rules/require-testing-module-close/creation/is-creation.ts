import { calledName } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { compilesTestingModule } from "../../../nest-test-module";

/**
 * Whether a call gives a testing module or application the file has to
 * close: the `.compile()` of a testing module, or a call of a function or
 * method named in `createAliases`.
 *
 * Resolves names in scope: call it while visiting.
 */
export function isCreation(
	sourceCode: SourceCode,
	call: ESTree.CallExpression,
	createAliases: ReadonlySet<string>
): boolean {
	const name = calledName(call);
	if (name !== null && createAliases.has(name)) {
		return true;
	}

	return compilesTestingModule(sourceCode, call);
}
