import type { PipeSymbol } from "@angular/compiler-cli";
import type ts from "typescript";

import { angularCompiler } from "./angular-compiler";

/**
 * The type of the value a pipe expression gives: what the call of its
 * `transform` returns in the code Angular type-checks the template with,
 * where a generic pipe is resolved for its arguments. `null` when the
 * program does not hold that code.
 */
export function pipeResultType(program: ts.Program, pipe: PipeSymbol): ts.Type | null {
	const file = program.getSourceFile(pipe.tcbLocation.tcbPath);
	if (file === undefined) {
		return null;
	}

	const call = callAt(file, pipe.tcbLocation.positionInFile);
	if (call === null) {
		return null;
	}

	return program.getTypeChecker().getTypeAtLocation(call);
}

/** The innermost call of `node` that covers `position`, or `null` when no call does. */
function callAt(node: ts.Node, position: number): ts.CallExpression | null {
	const { ts } = angularCompiler();
	let found: ts.CallExpression | null = null;

	node.forEachChild((child) => {
		if (child.pos <= position && position < child.end) {
			found = callAt(child, position);

			if (found === null && ts.isCallExpression(child)) {
				found = child;
			}
		}
	});

	return found;
}
