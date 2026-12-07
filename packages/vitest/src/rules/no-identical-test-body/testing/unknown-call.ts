import { arrowFunctionExpression, callExpression, identifier } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";

export function unknownCall(): ESTree.CallExpression {
	return callExpression(identifier("describe"), [arrowFunctionExpression()]);
}
