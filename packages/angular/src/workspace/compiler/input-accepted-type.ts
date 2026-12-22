import type { InputBindingSymbol } from "@angular/compiler-cli";
import type ts from "typescript";

import { angularCompiler } from "./angular-compiler";

interface StatementPosition {
	index: number;
	statements: ts.NodeArray<ts.Statement>;
}

/**
 * The type that the input of a binding accepts: the type of what the code
 * Angular type-checks the template with assigns the bound value to. A
 * signal input or an input with a `transform` accepts what it takes, not what
 * it holds. `null` when the program does not hold that code, or when the
 * binding sets the input of several directives.
 */
export function inputAcceptedType(program: ts.Program, binding: InputBindingSymbol): ts.Type | null {
	const [only, ...others] = binding.bindings;
	if (only === undefined || others.length > 0) {
		return null;
	}

	const file = program.getSourceFile(only.tcbLocation.tcbPath);
	if (file === undefined) {
		return null;
	}

	const target = assignmentTargetAt(file, only.tcbLocation.positionInFile);
	if (target === null) {
		return null;
	}

	return program.getTypeChecker().getTypeAtLocation(target);
}

/**
 * The left side of the assignment that Angular's code makes for the binding
 * at `position`: the statement that covers the position when it assigns, or
 * else the statement after it, as when the code first declares the input
 * the position stands for. `null` when neither assigns.
 */
function assignmentTargetAt(file: ts.SourceFile, position: number): ts.Expression | null {
	const { ts } = angularCompiler();
	const found = statementAt(file, position);
	if (found === null) {
		return null;
	}

	const [current, next] = found.statements.slice(found.index);
	const currentTarget = assignedBy(current);
	if (currentTarget !== null && currentTarget.pos <= position && position < currentTarget.end) {
		return currentTarget;
	}

	return assignedBy(next);

	function assignedBy(statement: ts.Statement | undefined): ts.Expression | null {
		if (statement === undefined || !ts.isExpressionStatement(statement)) {
			return null;
		}

		const { expression } = statement;
		if (ts.isBinaryExpression(expression) && expression.operatorToken.kind === ts.SyntaxKind.EqualsToken) {
			return expression.left;
		}

		return null;
	}
}

/** The innermost list of statements of `node` with a statement that covers `position`, and the index of that statement. */
function statementAt(node: ts.Node, position: number): StatementPosition | null {
	const { ts } = angularCompiler();
	const children: ts.Node[] = [];

	node.forEachChild((child) => {
		children.push(child);
	});

	for (const child of children) {
		if (child.pos <= position && position < child.end) {
			const inner = statementAt(child, position);
			if (inner !== null) {
				return inner;
			}
		}
	}

	if (!(ts.isBlock(node) || ts.isSourceFile(node))) {
		return null;
	}

	const index = node.statements.findIndex((statement) => statement.pos <= position && position < statement.end);
	if (index === -1) {
		return null;
	}

	return { index, statements: node.statements };
}
