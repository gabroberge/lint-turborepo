import type { ESTree } from "@oxlint/plugins";

/** The only statement of a branch, written with or without braces. */
export function soleStatement(branch: ESTree.Statement): ESTree.Statement | null {
	if (branch.type !== "BlockStatement") {
		return branch;
	}

	const [statement] = branch.body;
	if (statement === undefined || branch.body.length !== 1) {
		return null;
	}

	return statement;
}
