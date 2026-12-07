import type { ESTree } from "@oxlint/plugins";

/** A bare `Identifier` node named `name`, usable as a reference or as a property name. */
export function identifier(name: string): ESTree.IdentifierName & ESTree.IdentifierReference {
	return { name, type: "Identifier" } as unknown as ESTree.IdentifierName & ESTree.IdentifierReference;
}
