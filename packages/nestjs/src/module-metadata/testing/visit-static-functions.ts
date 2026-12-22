import type { FunctionNode } from "@gabroberge/oxlint-estree";
import { lines, visitCode } from "@gabroberge/oxlint-testing";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { staticFunctions } from "../estree/static-functions";

/** What `read` gives for each static function of each class of `code`, in source order. */
export function visitStaticFunctions<T>(
	code: readonly string[],
	read: (sourceCode: SourceCode, moduleClass: ESTree.Class, method: FunctionNode) => T
): T[] {
	return visitCode<T>(lines(...code), "database.module.ts", (context, collect) => ({
		ClassDeclaration(node) {
			for (const method of staticFunctions(node)) {
				collect(read(context.sourceCode, node, method));
			}
		}
	}));
}
