import type { ESTree } from "@oxlint/plugins";

/**
 * The declarator of a `let` that declares a single identifier, without a
 * definite assignment assertion.
 */
export function singleLetDeclarator(declaration: ESTree.VariableDeclaration): ESTree.VariableDeclarator | null {
	if (declaration.kind !== "let" || declaration.declarations.length !== 1) {
		return null;
	}

	const [declarator] = declaration.declarations;
	if (declarator === undefined || declarator.definite === true || declarator.id.type !== "Identifier") {
		return null;
	}

	return declarator;
}
