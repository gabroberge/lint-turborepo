import { staticTextMatches, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import type { TestCallTitle } from "../../../test-call";
import { testCallTitle } from "../../../test-call";

const WHEN_WORD = /\bwhen\b/iu;

/**
 * A titled `it` / `test` whose static title contains the word `when`.
 * Factory calls are not titled tests.
 */
export function whenInTestTitle(node: ESTree.CallExpression): TestCallTitle | null {
	const testTitle = testCallTitle(node);
	if (testTitle === null) {
		return null;
	}

	if (!staticTextMatches(unwrapExpression(testTitle.title), WHEN_WORD)) {
		return null;
	}

	return testTitle;
}
