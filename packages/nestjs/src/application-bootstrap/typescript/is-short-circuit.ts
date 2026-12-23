import type { TypeScript } from "@gabroberge/typescript-ast";
import type { BinaryExpression, Node } from "typescript";

/** Whether a node is `a && b`, `a || b` or `a ?? b`, whose right operand runs under a condition. */
export function isShortCircuit(ts: TypeScript, node: Node): node is BinaryExpression {
	if (!ts.isBinaryExpression(node)) {
		return false;
	}

	const { kind } = node.operatorToken;

	return (
		kind === ts.SyntaxKind.AmpersandAmpersandToken ||
		kind === ts.SyntaxKind.BarBarToken ||
		kind === ts.SyntaxKind.QuestionQuestionToken
	);
}
