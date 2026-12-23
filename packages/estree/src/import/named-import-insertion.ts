import type { ESTree } from "@oxlint/plugins";

import { endOf } from "../range/end-of";
import { startOf } from "../range/start-of";
import { namedSpecifiers } from "./named-specifiers";

export interface TextInsertion {
	/** The offset the text goes at. */
	position: number;
	text: string;
}

/**
 * What to insert so that a file imports the value `name` from the module
 * `source` under that name, or `null` when it already does:
 * - `, name` after the last named specifier of a value import of `source`
 *   that has some;
 * - else a declaration on its own line after the last import;
 * - else a declaration on its own line before the first statement.
 *
 * `import type` declarations and specifiers do not count, and neither does
 * the name imported under an alias. Whether the file binds `name` to
 * something else is not checked.
 */
export function namedImportInsertion(program: ESTree.Program, name: string, source: string): TextInsertion | null {
	const imports = program.body.filter((statement) => statement.type === "ImportDeclaration");
	const specifiers = imports
		.filter((declaration) => declaration.source.value === source && declaration.importKind !== "type")
		.flatMap((declaration) => namedSpecifiers(declaration));

	if (specifiers.some((specifier) => isValueImportOf(specifier, name))) {
		return null;
	}

	const lastSpecifier = specifiers.at(-1);
	if (lastSpecifier !== undefined) {
		return { position: endOf(lastSpecifier), text: `, ${name}` };
	}

	const declaration = `import { ${name} } from ${JSON.stringify(source)};`;
	const lastImport = imports.at(-1);
	if (lastImport !== undefined) {
		return { position: endOf(lastImport), text: `\n${declaration}` };
	}

	const [first] = program.body;
	if (first === undefined) {
		return { position: 0, text: `${declaration}\n` };
	}

	return { position: startOf(first), text: `${declaration}\n` };
}

function isValueImportOf(specifier: ESTree.ImportSpecifier, name: string): boolean {
	if (specifier.importKind === "type" || specifier.local.name !== name) {
		return false;
	}

	return specifier.imported.type === "Identifier" && specifier.imported.name === name;
}
