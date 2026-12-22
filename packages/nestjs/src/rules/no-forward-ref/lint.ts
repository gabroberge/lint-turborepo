import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { checkCall } from "./check-call";

export function lint(context: Context): VisitorWithHooks {
	return {
		CallExpression(node) {
			checkCall(context, node);
		}
	};
}
