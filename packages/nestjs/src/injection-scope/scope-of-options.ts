import { constantString, staticProperties, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import type { InjectionScope } from "./injection-scope";
import { scopeValue } from "./scope-value";

/**
 * The scope the arguments of `@Injectable` or `@Controller` declare, read
 * from the `scope` of an options object written in place. No argument, a
 * route prefix (a constant string or an array) and an object without `scope`
 * declare the default scope. A spread, a computed key or any other argument
 * may set a scope that cannot be read.
 */
export function scopeOfOptions(sourceCode: SourceCode, args: readonly ESTree.Argument[]): InjectionScope {
	const [first] = args;
	if (first === undefined) {
		return "default";
	}

	if (first.type === "SpreadElement") {
		return "unknown";
	}

	const options = unwrapExpression(first);
	if (options.type === "ObjectExpression") {
		return scopeOfObject(sourceCode, options);
	}

	if (options.type === "ArrayExpression" || constantString(sourceCode, options) !== null) {
		return "default";
	}

	return "unknown";
}

function scopeOfObject(sourceCode: SourceCode, object: ESTree.ObjectExpression): InjectionScope {
	const properties = staticProperties(object);
	if (properties.length !== object.properties.length) {
		return "unknown";
	}

	const scope = properties.find((property) => property.key === "scope");
	if (scope === undefined) {
		return "default";
	}

	return scopeValue(sourceCode, scope.value);
}
