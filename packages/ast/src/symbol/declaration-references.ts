import type { Identifier, Node, SourceFile, TypeChecker } from "typescript";

import type { TypeScript } from "../typescript";
import { resolvedSymbol } from "./resolved-symbol";

/**
 * The identifiers of `sourceFiles` that refer to what `name` declares,
 * outside the declaration itself: its own name, its decorators and its body
 * are left out. An identifier counts wherever it is written, as a value, as
 * a type, or in an import or export specifier, with imports and re-exports
 * followed.
 *
 * Only identifiers spelled as `name` are tried, in the files whose text
 * holds that spelling: one text search per file, then one symbol lookup per
 * identifier so spelled. Another name the declaration is reached under is
 * always given by an identifier spelled as `name`, which is in the result:
 * the specifier of a renaming import or export, the initializer of an alias.
 * Two forms are missed: a default export, which is imported without the
 * name, and a member read with a string, `ns["Name"]`.
 */
export function declarationReferences(
	ts: TypeScript,
	checker: TypeChecker,
	sourceFiles: readonly SourceFile[],
	name: Identifier
): Identifier[] {
	const declared = checker.getSymbolAtLocation(name);
	const declaration = name.parent;
	const references: Identifier[] = [];

	const visit = (node: Node): void => {
		if (node === declaration) {
			return;
		}

		if (ts.isIdentifier(node) && node.text === name.text && resolvedSymbol(ts, checker, node) === declared) {
			references.push(node);
		}

		ts.forEachChild(node, visit);
	};

	if (declared === undefined) {
		return [];
	}

	for (const sourceFile of sourceFiles) {
		if (sourceFile.text.includes(name.text)) {
			visit(sourceFile);
		}
	}

	return references;
}
