import type { ESTree } from "@oxlint/plugins";

import { namedSpecifiers } from "./named-specifiers";

/** The named specifiers written with an inline `type`, as in `import { type A }`. */
export function inlineTypeSpecifiers(node: ESTree.ImportDeclaration): ESTree.ImportSpecifier[] {
	return namedSpecifiers(node).filter((specifier) => specifier.importKind === "type");
}
