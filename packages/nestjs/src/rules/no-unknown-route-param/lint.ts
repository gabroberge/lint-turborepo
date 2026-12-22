import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { checkController } from "./check-controller";

export function lint(context: Context): VisitorWithHooks {
	return {
		ClassDeclaration(node) {
			checkController(context, node);
		},
		ClassExpression(node) {
			checkController(context, node);
		}
	};
}
