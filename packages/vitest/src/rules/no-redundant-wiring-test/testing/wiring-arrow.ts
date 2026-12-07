import { arrowFunctionExpression, blockStatement, expressionStatement } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";

import { expectDefined } from "./expect-defined";

export function wiringArrow(): ESTree.ArrowFunctionExpression {
	return arrowFunctionExpression(blockStatement([expressionStatement(expectDefined())]));
}
