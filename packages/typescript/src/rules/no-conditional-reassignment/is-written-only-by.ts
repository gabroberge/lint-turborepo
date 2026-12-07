import type { ESTree, Variable } from "@oxlint/plugins";

/**
 * Whether the only writes to `variable` are its initializer, when it has one,
 * and `assignments`. An assignment that targets another variable, or a write
 * anywhere else, such as `++`, `+=`, a loop or a closure, makes this false.
 */
export function isWrittenOnlyBy(
	variable: Variable,
	declarator: ESTree.VariableDeclarator,
	assignments: readonly ESTree.AssignmentExpression[]
): boolean {
	const targets: ESTree.Node[] = assignments.map((assignment) => assignment.left);
	if (declarator.init !== null) {
		targets.push(declarator.id);
	}

	const writes = variable.references.filter((reference) => reference.isWrite());

	return writes.length === targets.length && writes.every((reference) => targets.includes(reference.identifier));
}
