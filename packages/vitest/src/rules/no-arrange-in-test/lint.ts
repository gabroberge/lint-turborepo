import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { isArrangeAt } from "./arrange/is-arrange-at";
import { isInDirectTestBody } from "./test-body/is-in-direct-test-body";

export function lint(context: Context): VisitorWithHooks {
	return {
		ExpressionStatement(node) {
			if (isInDirectTestBody(node) && isArrangeAt(node)) {
				context.report({ messageId: "arrangeInTest", node });
			}
		},
		VariableDeclarator(node) {
			if (isInDirectTestBody(node) && isArrangeAt(node)) {
				context.report({ messageId: "arrangeInTest", node });
			}
		}
	};
}
