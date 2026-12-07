import type { ESTree, Variable } from "@oxlint/plugins";

export interface ImportBinding {
	declaration: ESTree.ImportDeclaration;
	specifier: ESTree.ImportDeclarationSpecifier;
}

/**
 * The import declaration and specifier that declare `variable`, or `null`
 * when the variable has any other or any additional declaration, such as a
 * local `const` or `import x = require(…)`.
 */
export function importBinding(variable: Variable): ImportBinding | null {
	if (variable.defs.length !== 1) {
		return null;
	}

	const [definition] = variable.defs;
	if (definition?.type !== "ImportBinding" || definition.parent?.type !== "ImportDeclaration") {
		return null;
	}

	return {
		declaration: definition.parent,
		specifier: definition.node as ESTree.ImportDeclarationSpecifier
	};
}
