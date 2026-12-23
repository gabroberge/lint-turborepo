import { isInlineFunction, staticProperties, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { FunctionNode } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { providerShape } from "../policy/provider-shape";
import { injectedToken } from "./injected-token";
import type { LocatedProviderEntry, LocatedUnknownEntry } from "./located-entry";
import { readList } from "./read-list";
import { tokenIdentityOf } from "./token-identity-of";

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
	const shape = providerShape(properties, object.properties.length);
	if (shape === null) {
		return { kind: "unknown", node: object };
	}

	const { provide, use } = shape;
	const token = tokenIdentityOf(sourceCode, provide.value);
	if (use !== "useFactory") {
		return { kind: "provider", node: object, provide: provide.value, token, use };
	}

	const factory = properties.find((property) => property.key === use);
	const inject = properties.find((property) => property.key === "inject");

	return {
		factory: inlineFunction(factory?.value),
		inject: readList(inject?.value, (element) => injectedToken(sourceCode, element)),
		kind: "provider",
		node: object,
		provide: provide.value,
		token,
		use
	};
}

function inlineFunction(value: ESTree.Expression | undefined): FunctionNode | null {
	if (value === undefined) {
		return null;
	}

	const node = unwrapExpression(value);
	if (!isInlineFunction(node)) {
		return null;
	}

	return node;
}
