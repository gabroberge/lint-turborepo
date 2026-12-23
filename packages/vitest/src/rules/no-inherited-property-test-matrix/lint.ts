import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { loadedTypescript } from "../../typescript";
import { observeTests } from "./observe/observe-test";
import { createOwnershipResolver } from "./ownership/resolver";
import type { RecognizedTest } from "./recognize/test";
import { recognizeTest } from "./recognize/test";
import { collectReports } from "./report/collect-reports";
import { absoluteFilename } from "./source/absolute-filename";
import { withLinterSources } from "./source/linter-sources";

export function lint(context: Context): VisitorWithHooks {
	const tests: RecognizedTest[] = [];

	return {
		CallExpression(node) {
			const test = recognizeTest(node);
			if (test !== null) {
				tests.push(test);
			}
		},
		"Program:exit"() {
			if (tests.length === 0) {
				return;
			}

			const coverages = observeTests(tests);
			if (coverages.length === 0) {
				return;
			}

			const reports = withLinterSources(context, () => {
				const resolver = createOwnershipResolver(
					loadedTypescript(),
					absoluteFilename(context),
					context.sourceCode.text
				);

				return [...collectReports(coverages, resolver)];
			});

			for (const report of reports) {
				context.report({
					data: {
						owner: report.owner,
						property: report.property
					},
					messageId: "inheritedPropertyMatrix",
					node: report.node
				});
			}
		}
	};
}
