import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { enclosingDescribeCallbacks } from "../../test-call";
import { redundantWiringRemovals } from "./removal/redundant-wiring-removals";
import { createExecutableTests } from "./test/executable-tests";

export function lint(context: Context): VisitorWithHooks {
	const tests = createExecutableTests();

	return {
		...tests.visitors,
		CallExpression(node) {
			const suite = enclosingDescribeCallbacks(node).at(-1)?.callback ?? null;
			tests.record(node, suite);
		},
		"Program:exit"() {
			for (const removal of redundantWiringRemovals(context.sourceCode.text, tests.recorded())) {
				context.report({
					fix(fixer) {
						if (removal.range === null) {
							return null;
						}

						return fixer.removeRange(removal.range);
					},
					messageId: "redundantWiringTest",
					node: removal.node
				});
			}
		}
	};
}
