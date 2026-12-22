import { indentOf, namedImportInsertion, startOf } from "@gabroberge/oxlint-estree";
import type { ESTree, Fix, Fixer, SourceCode } from "@oxlint/plugins";

import { NEST_COMMON } from "../../../nest-decorator";

/**
 * Write `@name()` on its own line above a class declaration, before its
 * `export` keyword, and import `name` from `@nestjs/common` when the file
 * does not.
 */
export function addDecorator(fixer: Fixer, sourceCode: SourceCode, node: ESTree.Class, name: string): Fix[] {
	const declaration = exportedDeclaration(node);
	const start = startOf(declaration);
	const decorator = fixer.insertTextBeforeRange(
		[start, start],
		`@${name}()\n${indentOf(sourceCode.text, declaration)}`
	);

	const imported = namedImportInsertion(sourceCode.ast, name, NEST_COMMON);
	if (imported === null) {
		return [decorator];
	}

	// The import comes first: both land at the same offset when the class starts a file without imports.
	return [fixer.insertTextBeforeRange([imported.position, imported.position], imported.text), decorator];
}

function exportedDeclaration(node: ESTree.Class): ESTree.Node {
	const { parent } = node;
	if (parent.type === "ExportNamedDeclaration" || parent.type === "ExportDefaultDeclaration") {
		return parent;
	}

	return node;
}
