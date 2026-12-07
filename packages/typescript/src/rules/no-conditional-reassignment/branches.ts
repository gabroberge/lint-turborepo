import type { ESTree } from "@oxlint/plugins";

/** The single assignment of each branch of an `if` chain. */
export interface Branches {
	assignments: ESTree.AssignmentExpression[];
	/** Whether the chain ends with an `else`, so that one branch always runs. */
	exhaustive: boolean;
}
