import { isInlineFunction, staticProperties, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { FunctionNode } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { injectedToken } from "./injected-token";
import type { LocatedProviderEntry, LocatedUnknownEntry } from "./located-entry";
import { readList } from "./read-list";
import { tokenIdentityOf } from "./token-identity-of";

const SUBSTITUTION_KEYS = ["useClass", "useExisting", "useValue"] as const;

const USE_KEYS = new Set<string>([...SUBSTITUTION_KEYS, "useFactory"]);

/**
 * A provider object: its `provide` token and the one of `useClass`,
 * `useExisting`, `useFactory` or `useValue` it has, with the `inject` of a
 * factory. Unknown when it has a spread, a computed key, a method or an
 * accessor, no `provide`, or not exactly one of the four.
 *
 * Resolves names in scope: call it while visiting.
 */
export function providerEntry(
	sourceCode: SourceCode,
	object: ESTree.ObjectExpression
): LocatedProviderEntry | LocatedUnknownEntry {
	const properties = staticProperties(object);
	const provide = properties.find((property) => property.key === "provide");
	const [use, ...otherUses] = properties.filter((property) => USE_KEYS.has(property.key));
	if (
		provide === undefined ||
		use === undefined ||
		otherUses.length > 0 ||
		properties.length !== object.properties.length
	) {
		return { kind: "unknown", node: object };
	}

	const token = tokenIdentityOf(sourceCode, provide.value);
	const substitution = SUBSTITUTION_KEYS.find((key) => key === use.key);
	if (substitution !== undefined) {
		return { kind: "provider", node: object, provide: provide.value, token, use: substitution };
	}

	const inject = properties.find((property) => property.key === "inject");

	return {
		factory: inlineFunction(use.value),
		inject: readList(inject?.value, (element) => injectedToken(sourceCode, element)),
		kind: "provider",
		node: object,
		provide: provide.value,
		token,
		use: "useFactory"
	};
}

function inlineFunction(value: ESTree.Expression): FunctionNode | null {
	const node = unwrapExpression(value);
	if (!isInlineFunction(node)) {
		return null;
	}

	return node;
}
