import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { enclosingDescribeCallbacks } from "../../test-call";
import { isTitledDescribe } from "./suite/is-titled-describe";
import { leadingWhenTitle } from "./title/leading-when-title";

export function lint(context: Context): VisitorWithHooks {
	return {
		CallExpression(node) {
			if (!isTitledDescribe(node) || enclosingDescribeCallbacks(node).length > 0) {
				return;
			}

			const title = leadingWhenTitle(node.arguments[0]);
			if (title === null) {
				return;
			}

			context.report({
				messageId: "whenInSuiteTitle",
				node: title
			});
		}
	};
}
