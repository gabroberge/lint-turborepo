import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { testCallTitle } from "../../test-call";
import { titleContainsIf } from "./title/contains-if";

export function lint(context: Context): VisitorWithHooks {
	return {
		CallExpression(node) {
			const testTitle = testCallTitle(node);
			if (testTitle === null) {
				return;
			}

			if (!titleContainsIf(testTitle.title)) {
				return;
			}

			context.report({
				data: { callee: testTitle.callee },
				messageId: "ifInTitle",
				node: testTitle.title
			});
		}
	};
}
