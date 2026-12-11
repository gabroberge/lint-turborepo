import type { ESTree } from "@oxlint/plugins";

/** A bare `AssignmentPattern` node, a binding with a default: `left = right`. */
export function assignmentPattern(left: ESTree.BindingPattern, right: ESTree.Expression): ESTree.AssignmentPattern {
	return { left, right, type: "AssignmentPattern" } as unknown as ESTree.AssignmentPattern;
}
