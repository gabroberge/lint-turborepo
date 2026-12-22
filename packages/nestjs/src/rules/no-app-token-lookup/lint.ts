import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { checkInject } from "./check-inject";
import { checkLookup } from "./check-lookup";
import { checkProvider } from "./check-provider";

export function lint(context: Context): VisitorWithHooks {
	return {
		CallExpression(node) {
			checkLookup(context, node);
		},
		Decorator(node) {
			checkInject(context, node);
		},
		ObjectExpression(node) {
			checkProvider(context, node);
		}
	};
}
