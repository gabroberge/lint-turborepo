import { startOf } from "@gabroberge/oxlint-estree";
import { innermostAt } from "@gabroberge/typescript-ast";
import type { Context, ESTree } from "@oxlint/plugins";

import { lintedProgram, loadedTypescript } from "../workspace";
import type { ValueTrace } from "./model/value-trace";
import { functionTrace } from "./typescript/function-trace";

/**
 * What the function a name of the linted file is imported as does with its
 * parameter at `index`, read from the program of the TypeScript project
 * that holds the file. `null` when no project holds it, or when the name
 * does not lead to one function with a body in a file of the project.
 *
 * TypeScript loads on the first call for a file that may be in a project.
 */
export function importedFunctionTrace(
	context: Context,
	callee: ESTree.IdentifierReference,
	index: number
): ValueTrace | null {
	const linted = lintedProgram(context);
	if (linted === null) {
		return null;
	}

	const ts = loadedTypescript();
	const name = innermostAt(linted.sourceFile, startOf(callee), (node) => {
		if (!ts.isIdentifier(node)) {
			return null;
		}

		return node;
	});
	if (name === null) {
		return null;
	}

	return functionTrace({ checker: linted.program.getTypeChecker(), program: linted.program, ts }, name, index);
}
