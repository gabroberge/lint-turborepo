import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { checkModule } from "./check-module";

export function lint(context: Context): VisitorWithHooks {
	return {
		ClassDeclaration(node) {
			checkModule(context, node);
		},
		ClassExpression(node) {
			checkModule(context, node);
		}
	};
}
