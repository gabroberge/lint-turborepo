import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { checkController } from "./check-controller";

/** Reads `sourceCode` only while visiting, so it is safe from `createOnce`. */
export function lint(context: Context): VisitorWithHooks {
	return {
		"ClassDeclaration:exit"(node) {
			checkController(context, node);
		},
		"ClassExpression:exit"(node) {
			checkController(context, node);
		}
	};
}
