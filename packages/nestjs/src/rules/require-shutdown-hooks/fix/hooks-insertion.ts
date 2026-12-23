import { indentOf, isFunctionNode, startOf, statementList } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

export interface HooksInsertion {
	position: number;
	text: string;
}

const INSERTABLE_BEFORE = new Set(["ExpressionStatement", "ReturnStatement", "VariableDeclaration"]);

/**
 * Where to write `<name>.enableShutdownHooks();` so that it runs right
 * before the call that starts the application: before the statement that
 * holds the call, on a line of its own with the same indentation. `null`
 * when that statement is not one of a block or of the file, as for the body
 * of an arrow function or of an `if` without braces.
 */
export function hooksInsertion(
	sourceCode: SourceCode,
	start: ESTree.CallExpression,
	name: string
): HooksInsertion | null {
	const statement = holdingStatement(start);
	if (statement === null) {
		return null;
	}

	return {
		position: startOf(statement),
		text: `${name}.enableShutdownHooks();\n${indentOf(sourceCode.text, statement)}`
	};
}

function holdingStatement(call: ESTree.CallExpression): ESTree.Node | null {
	let current: ESTree.Node = call;

	while (current.parent !== null && !isFunctionNode(current.parent)) {
		const parent: ESTree.Node = current.parent;
		if (statementList(parent).includes(current)) {
			return insertable(current);
		}

		current = parent;
	}

	return null;
}

function insertable(statement: ESTree.Node): ESTree.Node | null {
	if (!INSERTABLE_BEFORE.has(statement.type)) {
		return null;
	}

	return statement;
}
