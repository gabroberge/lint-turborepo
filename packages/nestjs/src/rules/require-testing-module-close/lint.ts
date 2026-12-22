import type { Context, ESTree, VisitorWithHooks } from "@oxlint/plugins";

import { checkCreation } from "./check-creation";
import { isCreation } from "./creation/is-creation";

interface Options {
	closeAliases?: string[];
	createAliases?: string[];
}

export function lint(context: Context): VisitorWithHooks {
	const options = context.options[0] as Options | undefined;
	const createAliases = new Set(options?.createAliases);
	const closingNames = new Set(["close", ...(options?.closeAliases ?? [])]);

	const creations: ESTree.CallExpression[] = [];

	return {
		CallExpression(node) {
			if (isCreation(context.sourceCode, node, createAliases)) {
				creations.push(node);
			}
		},
		// A close can be written anywhere in the file, so a creation is judged once the whole file is read.
		"Program:exit"() {
			for (const creation of creations) {
				checkCreation(context, creation, closingNames);
			}
		}
	};
}
