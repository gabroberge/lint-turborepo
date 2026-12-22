import type { StaticProperty } from "@gabroberge/typescript-ast";
import { staticProperties } from "@gabroberge/typescript-ast";
import type { ObjectLiteralExpression } from "typescript";

import type { InjectionScope } from "../../injection-scope";
import { typedScopeValue } from "../../injection-scope";
import type { UnknownEntry } from "../model/module-entry";
import type { TokenIdentity } from "../model/token-identity";
import { providerShape } from "../policy/provider-shape";
import { elementList } from "./element-list";
import { expressionToken } from "./expression-token";
import { injectElement } from "./inject-element";
import { injectionToken } from "./injection-token";
import type { ProgramReader } from "./program-reader";
import type { ReadProviderEntry } from "./sourced-entry";

/**
 * A provider object of a TypeScript program, the counterpart of
 * `providerEntry`: its `provide` token, the one of `useClass`,
 * `useExisting`, `useFactory` or `useValue` it has, the class `useClass`
 * names, the token `useExisting` names, the `inject` of a factory, and the
 * scope it sets. Unknown when it has a spread, a computed key, a method or
 * an accessor, no `provide`, or not exactly one of the four.
 */
export function literalProvider(
	reader: ProgramReader,
	object: ObjectLiteralExpression
): ReadProviderEntry | UnknownEntry {
	const properties = staticProperties(reader.ts, object);
	const shape = providerShape(properties, object.properties.length);
	if (shape === null) {
		return { kind: "unknown" };
	}

	const { use } = shape;
	const scope = providerScope(reader, properties);
	const token = expressionToken(reader, shape.provide.value);
	if (use !== "useFactory") {
		return {
			alias: providerAlias(reader, properties),
			implementation: providerImplementation(reader, properties),
			kind: "provider",
			scope,
			token,
			use
		};
	}

	const inject = properties.find((property) => property.key === "inject");

	return {
		alias: null,
		implementation: null,
		inject: elementList(reader, inject?.value, (element) => injectElement(reader, element)),
		kind: "provider",
		scope,
		token,
		use
	};
}

function providerAlias(reader: ProgramReader, properties: readonly StaticProperty[]): TokenIdentity | null {
	const useExisting = properties.find((property) => property.key === "useExisting");
	if (useExisting === undefined) {
		return null;
	}

	return injectionToken(reader, useExisting.value);
}

function providerImplementation(reader: ProgramReader, properties: readonly StaticProperty[]): TokenIdentity | null {
	const useClass = properties.find((property) => property.key === "useClass");
	if (useClass === undefined) {
		return null;
	}

	return expressionToken(reader, useClass.value);
}

function providerScope(reader: ProgramReader, properties: readonly StaticProperty[]): InjectionScope | null {
	const scope = properties.find((property) => property.key === "scope");
	if (scope === undefined) {
		return null;
	}

	return typedScopeValue(reader.ts, reader.checker, scope.value);
}
