import { endOf, indentOf, startOf } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { movedSpecifier } from "./moved-specifier";

/**
 * An `import type` for the given specifiers, from the same module and with the
 * same import attributes as `node`. Aliases and the comments of each specifier
 * are kept as written. A line comment needs the end of its line, so with one
 * the import is written one specifier per line.
 */
export function typeImportText(
	sourceCode: SourceCode,
	node: ESTree.ImportDeclaration,
	inlineTypes: ESTree.ImportSpecifier[]
): string {
	const { text } = sourceCode;
	const tail = text.slice(startOf(node.source), endOf(node));
	const moved = inlineTypes.map((specifier) => movedSpecifier(sourceCode, specifier));

	if (!moved.some((specifier) => specifier.hasLineComment)) {
		const items = moved.map((specifier) => [...specifier.leading, specifier.text, ...specifier.trailing].join(" "));

		return `import type { ${items.join(", ")} } from ${tail}`;
	}

	const indent = indentOf(text, node);
	const rows = moved.flatMap((specifier) => [
		...specifier.leading.map((comment) => `${indent}\t${comment}`),
		[`${indent}\t${specifier.text},`, ...specifier.trailing].join(" ")
	]);

	return `import type {\n${rows.join("\n")}\n${indent}} from ${tail}`;
}
