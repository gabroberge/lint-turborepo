import type { ESTree, Variable } from "@oxlint/plugins";

/** The identifiers that read a variable, in the order the scope analysis lists them. */
export function variableReads(variable: Variable): ESTree.Node[] {
	return variable.references.filter((reference) => reference.isRead()).map((reference) => reference.identifier);
}
