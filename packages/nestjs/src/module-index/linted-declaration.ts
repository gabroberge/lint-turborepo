import { startOf } from "@gabroberge/oxlint-estree";
import type { Context, ESTree } from "@oxlint/plugins";

import type { TokenIdentity } from "../module-metadata";
import { lintedModuleIndex } from "./linted-module-index";
import type { ModuleIndex } from "./module-index";

export interface LintedDeclaration {
	index: ModuleIndex;
	/** The class as the index identifies it: by its name in the linted file. */
	token: TokenIdentity;
}

/**
 * The token of the class a rule is visiting, with the module index of the
 * project that holds the linted file. `null` when the class has no name, or
 * when no TypeScript project holds the file.
 */
export function lintedDeclaration(context: Context, node: ESTree.Class): LintedDeclaration | null {
	if (node.id === null) {
		return null;
	}

	const linted = lintedModuleIndex(context);
	if (linted === null) {
		return null;
	}

	return {
		index: linted.index,
		token: { file: linted.file, kind: "declaration", name: node.id.name, start: startOf(node.id) }
	};
}
