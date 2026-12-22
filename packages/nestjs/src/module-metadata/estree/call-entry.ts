import { nonComputedMemberName, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { forwardReference } from "./forward-reference";
import type { LocatedEntry } from "./located-entry";
import { tokenIdentityOf } from "./token-identity-of";

/**
 * A call written as an entry: `forwardRef(() => X)` where `X` has a known
 * identity, or a method called on an imported or declared class, such as
 * `ConfigModule.forRoot()`. Any other call is unknown.
 */
export function callEntry(sourceCode: SourceCode, call: ESTree.CallExpression): LocatedEntry {
	const forwarded = forwardReference(sourceCode, call);
	if (forwarded !== null) {
		return forwardReferenceEntry(sourceCode, call, forwarded);
	}

	const callee = unwrapExpression(call.callee);
	if (callee.type !== "MemberExpression") {
		return { kind: "unknown", node: call };
	}

	const method = nonComputedMemberName(callee);
	const token = tokenIdentityOf(sourceCode, callee.object);
	if (method === null || (token.kind !== "declaration" && token.kind !== "import")) {
		return { kind: "unknown", node: call };
	}

	return { kind: "dynamic-module", method, node: call, token };
}

function forwardReferenceEntry(
	sourceCode: SourceCode,
	call: ESTree.CallExpression,
	forwarded: ESTree.Expression
): LocatedEntry {
	const token = tokenIdentityOf(sourceCode, forwarded);
	if (token.kind === "unknown") {
		return { kind: "unknown", node: call };
	}

	return { kind: "forward-reference", node: call, token };
}
