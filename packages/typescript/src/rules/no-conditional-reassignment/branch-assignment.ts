import { soleStatement } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

/** The plain `=` assignment to an identifier that makes up the whole branch. */
export function branchAssignment(branch: ESTree.Statement): ESTree.AssignmentExpression | null {
	const statement = soleStatement(branch);
	if (statement?.type !== "ExpressionStatement") {
		return null;
	}

	const { expression } = statement;
	if (
		expression.type !== "AssignmentExpression" ||
		expression.operator !== "=" ||
		expression.left.type !== "Identifier"
	) {
		return null;
	}

	return expression;
}
