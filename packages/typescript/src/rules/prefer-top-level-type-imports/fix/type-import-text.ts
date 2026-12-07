import { endOf, startOf } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

/**
 * An `import type` for the given specifiers, from the same module and with the
 * same import attributes as `node`. Aliases are kept as written.
 */
export function typeImportText(
	text: string,
	node: ESTree.ImportDeclaration,
	inlineTypes: ESTree.ImportSpecifier[]
): string {
	const names = inlineTypes.map((specifier) => text.slice(startOf(specifier.imported), endOf(specifier)));
	const tail = text.slice(startOf(node.source), endOf(node));

	return `import type { ${names.join(", ")} } from ${tail}`;
}
