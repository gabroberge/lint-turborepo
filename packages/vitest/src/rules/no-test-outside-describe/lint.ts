import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { enclosingDescribeCallbacks } from "../../test-call";
import { recognizedTestName } from "./test/recognized-test";

export function lint(context: Context): VisitorWithHooks {
	return {
		CallExpression(node) {
			const calleeName = recognizedTestName(node);

			// The outermost describe is the suite: a test belongs below it.
			if (calleeName === null || enclosingDescribeCallbacks(node).length > 1) {
				return;
			}

			context.report({
				data: { callee: calleeName },
				messageId: "outsideDescribe",
				node
			});
		}
	};
}
