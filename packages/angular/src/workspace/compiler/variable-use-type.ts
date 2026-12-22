import type ts from "typescript";

import { angularCompiler } from "./angular-compiler";

/**
 * The type of the use of a template variable that the code Angular
 * type-checks the template with writes for `block`, where it spans
 * `start` to `end` in the linted file: the type the template narrows it to
 * there, which the type of the variable itself is not. `null` when the block
 * holds no such use.
 */
export function variableUseType(program: ts.Program, block: ts.Node, start: number, end: number): ts.Type | null {
	const use = useAt(block, `/*${start},${end}*/`);
	if (use === null) {
		return null;
	}

	return program.getTypeChecker().getTypeAtLocation(use);
}

function isMarked(identifier: ts.Identifier, marker: string): boolean {
	const { ts } = angularCompiler();
	const text = identifier.getSourceFile().text;

	return (ts.getTrailingCommentRanges(text, identifier.end) ?? []).some(
		(range) => text.slice(range.pos, range.end) === marker
	);
}

/** The first identifier of `node` that the code follows with `marker`, the comment that maps it to the template. */
function useAt(node: ts.Node, marker: string): ts.Identifier | null {
	const { ts } = angularCompiler();

	if (ts.isIdentifier(node) && isMarked(node, marker)) {
		return node;
	}

	let found: ts.Identifier | null = null;

	node.forEachChild((child) => {
		found ??= useAt(child, marker);
	});

	return found;
}
