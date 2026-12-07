import type { ESTree } from "@oxlint/plugins";

import { branchAssignment } from "./branch-assignment";
import type { Branches } from "./branches";

/**
 * The assignments of an `if` chain, `else if` included, when every branch is a
 * single plain assignment to an identifier. Whether the branches all assign
 * the same variable is left to the caller.
 */
export function branchAssignments(statement: ESTree.IfStatement): Branches | null {
	const assignment = branchAssignment(statement.consequent);
	if (assignment === null) {
		return null;
	}

	const { alternate } = statement;
	if (alternate === null) {
		return { assignments: [assignment], exhaustive: false };
	}

	if (alternate.type === "IfStatement") {
		const rest = branchAssignments(alternate);
		if (rest === null) {
			return null;
		}

		return { assignments: [assignment, ...rest.assignments], exhaustive: rest.exhaustive };
	}

	const last = branchAssignment(alternate);
	if (last === null) {
		return null;
	}

	return { assignments: [assignment, last], exhaustive: true };
}
