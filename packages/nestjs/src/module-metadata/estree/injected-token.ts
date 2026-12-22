import { staticProperties, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import type { TokenIdentity } from "../model/token-identity";
import { forwardReference } from "./forward-reference";
import type { LocatedInjectedToken } from "./located-entry";
import { tokenIdentityOf } from "./token-identity-of";

/**
 * One element of a factory's `inject`: a token, `forwardRef(() => token)`, or
 * `{ token, optional }`. An object with a spread, a computed key or no
 * `token` is one position with an unknown token.
 */
export function injectedToken(sourceCode: SourceCode, element: ESTree.Expression): LocatedInjectedToken {
	const node = unwrapExpression(element);
	if (node.type !== "ObjectExpression") {
		return { node, token: referencedToken(sourceCode, node) };
	}

	const properties = staticProperties(node);
	const token = properties.find((property) => property.key === "token");
	if (token === undefined || properties.length !== node.properties.length) {
		return { node, token: { kind: "unknown" } };
	}

	return { node, token: referencedToken(sourceCode, token.value) };
}

function referencedToken(sourceCode: SourceCode, expression: ESTree.Expression): TokenIdentity {
	return tokenIdentityOf(sourceCode, forwardReference(sourceCode, expression) ?? expression);
}
