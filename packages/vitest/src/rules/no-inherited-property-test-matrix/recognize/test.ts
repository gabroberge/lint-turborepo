import type { FunctionNode } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { testCallCallback } from "../../../test-call";
import type { CaseCount } from "../each/case-count";
import { caseCountOf } from "../each/case-count";

export interface RecognizedTest {
	body: NonNullable<FunctionNode["body"]>;
	callback: FunctionNode;
	caseCount: CaseCount;
	reportNode: ESTree.CallExpression;
}

export function recognizeTest(node: ESTree.CallExpression): RecognizedTest | null {
	const callback = testCallCallback(node);
	if (callback?.body == null) {
		return null;
	}

	return {
		body: callback.body,
		callback,
		caseCount: caseCountOf(node),
		reportNode: node
	};
}
