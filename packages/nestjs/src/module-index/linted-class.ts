import type { Context, ESTree } from "@oxlint/plugins";

import { lintedDeclaration } from "./linted-declaration";
import type { IndexedClass } from "./module-index";

/**
 * What the module index knows of the class declaration a rule is visiting,
 * from every file of the project: the modules that list it, the places that
 * have Nest instantiate it. `null` when the class has no name, when it is
 * not a class declaration, or when no TypeScript project holds the file.
 */
export function lintedClass(context: Context, node: ESTree.Class): IndexedClass | null {
	const declared = lintedDeclaration(context, node);
	if (declared === null) {
		return null;
	}

	return declared.index.classOf(declared.token);
}
