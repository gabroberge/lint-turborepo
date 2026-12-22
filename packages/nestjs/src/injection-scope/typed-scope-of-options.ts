import type { TypeScript } from "@gabroberge/typescript-ast";
import { constantString, staticProperties, unwrapExpression } from "@gabroberge/typescript-ast";
import type { Expression, TypeChecker } from "typescript";

import type { InjectionScope } from "./injection-scope";
import { scopeOfProperties } from "./scope-of-properties";
import { typedScopeValue } from "./typed-scope-value";

/**
 * The scope the arguments of `@Injectable` or `@Controller` declare in a
 * TypeScript program, the counterpart of `scopeOfOptions`: the `scope` of an
 * options object written in place. No argument, a route prefix (a constant
 * string or an array) and an object without `scope` declare the default
 * scope. A spread, a computed key or any other argument may set a scope that
 * cannot be read.
 */
export function typedScopeOfOptions(ts: TypeScript, checker: TypeChecker, args: readonly Expression[]): InjectionScope {
	const [first] = args;
	if (first === undefined) {
		return "default";
	}

	if (ts.isSpreadElement(first)) {
		return "unknown";
	}

	const options = unwrapExpression(ts, first);
	if (ts.isObjectLiteralExpression(options)) {
		return scopeOfProperties(staticProperties(ts, options), options.properties.length, (scope) =>
			typedScopeValue(ts, checker, scope.value)
		);
	}

	if (ts.isArrayLiteralExpression(options) || constantString(ts, checker, options) !== null) {
		return "default";
	}

	return "unknown";
}
