import { startOf } from "@gabroberge/oxlint-estree";
import type { Context, ESTree } from "@oxlint/plugins";

import { lintedModuleIndex } from "./linted-module-index";
import type { IndexedModule } from "./module-index";

/**
 * What the module index knows of the class a rule is visiting: its module
 * definition in the model of the ESTree reader, with imported names read as
 * what they are bound to. `null` when the class is not a named `@Module`
 * class, or when no TypeScript project holds the file.
 *
 * An entry of the index matches the entry the ESTree reader gives for the
 * same array element when its `file` is the `file` of the module's token and
 * its `start` is the start of the element's node.
 */
export function lintedModule(context: Context, node: ESTree.Class): IndexedModule | null {
	if (node.id === null) {
		return null;
	}

	const linted = lintedModuleIndex(context);
	if (linted === null) {
		return null;
	}

	return linted.index.moduleOf({
		file: linted.file,
		kind: "declaration",
		name: node.id.name,
		start: startOf(node.id)
	});
}
