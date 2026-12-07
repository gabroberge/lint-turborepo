import type { Context, ESTree } from "@oxlint/plugins";

import { branchAssignments } from "./branch-assignments";
import { followingStatement } from "./following-statement";
import { isReadWithin } from "./is-read-within";
import { isWrittenOnlyBy } from "./is-written-only-by";
import { singleLetDeclarator } from "./single-let-declarator";

export function lint(context: Context, declaration: ESTree.VariableDeclaration): void {
	const declarator = singleLetDeclarator(declaration);
	if (declarator === null) {
		return;
	}

	const statement = followingStatement(declaration);
	if (statement?.type !== "IfStatement") {
		return;
	}

	const branches = branchAssignments(statement);
	if (branches === null) {
		return;
	}

	if (declarator.init === null && !branches.exhaustive) {
		return;
	}

	const [variable] = context.sourceCode.getDeclaredVariables(declarator);
	if (variable === undefined) {
		return;
	}

	if (!isWrittenOnlyBy(variable, declarator, branches.assignments) || isReadWithin(variable, statement)) {
		return;
	}

	context.report({
		data: { name: variable.name },
		messageId: "conditionalReassignment",
		node: declarator.id
	});
}
