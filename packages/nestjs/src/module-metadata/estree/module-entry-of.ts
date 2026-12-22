import { unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { callEntry } from "./call-entry";
import type { LocatedEntry } from "./located-entry";
import { providerEntry } from "./provider-entry";
import { tokenIdentityOf } from "./token-identity-of";

/**
 * One element of `providers`, `imports`, `controllers` or `exports`: a
 * provider object, a call, or a class or token of known identity. Anything
 * else is unknown, a name bound to a provider object or to an array included.
 */
export function moduleEntryOf(sourceCode: SourceCode, element: ESTree.Expression): LocatedEntry {
	const node = unwrapExpression(element);
	if (node.type === "ObjectExpression") {
		return providerEntry(sourceCode, node);
	}

	if (node.type === "CallExpression") {
		return callEntry(sourceCode, node);
	}

	const token = tokenIdentityOf(sourceCode, node);
	if (token.kind === "unknown") {
		return { kind: "unknown", node };
	}

	return { kind: "reference", node, token };
}
