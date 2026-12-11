import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { isInDirectBeforeEach } from "./before-each/is-in-direct-before-each";
import { isViSpyOn } from "./spy-on/is-vi-spy-on";

export function lint(context: Context): VisitorWithHooks {
	return {
		CallExpression(node) {
			if (isViSpyOn(node) && !isInDirectBeforeEach(node)) {
				context.report({ messageId: "spyOnOutsideBeforeEach", node });
			}
		}
	};
}
