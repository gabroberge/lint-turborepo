import {
	decoratorTarget,
	expressionArgument,
	namespacedIdentifierName,
	staticKey,
	unwrapExpression
} from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { sortedKeys } from "./sorted-keys";

export interface MetadataArray {
	array: ESTree.ArrayExpression;
	decorator: string;
	key: ESTree.PropertyKey;
	keyName: string;
}

/**
 * The arrays to sort in the metadata object of `@NgModule({ … })`,
 * `@Component({ … })` or `@Directive({ … })`, written as a literal first
 * argument. A computed key or a value that is not an array literal is skipped.
 */
export function metadataArrays(decorator: ESTree.Decorator, sortOrderSensitive: boolean): MetadataArray[] {
	const expression = unwrapExpression(decorator.expression);
	if (expression.type !== "CallExpression") {
		return [];
	}

	const decoratorName = namespacedIdentifierName(unwrapExpression(decoratorTarget(expression)));
	if (decoratorName === null) {
		return [];
	}

	const keys = sortedKeys(decoratorName, sortOrderSensitive);
	const argument = expressionArgument(expression.arguments[0]);
	if (keys.length === 0 || argument === null) {
		return [];
	}

	const metadata = unwrapExpression(argument);
	if (metadata.type !== "ObjectExpression") {
		return [];
	}

	return metadata.properties.flatMap((property) => {
		if (property.type !== "Property" || property.computed) {
			return [];
		}

		const keyName = staticKey(property.key);
		const value = unwrapExpression(property.value);
		if (keyName === null || !keys.includes(keyName) || value.type !== "ArrayExpression") {
			return [];
		}

		return [{ array: value, decorator: decoratorName, key: property.key, keyName }];
	});
}
