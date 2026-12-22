import type { Expression, ObjectLiteralExpression, PropertyName } from "typescript";

import type { TypeScript } from "../typescript";

export interface StaticProperty {
	key: string;
	value: Expression;
}

/**
 * The `key: value` properties of an object literal whose key is a name or a
 * string, in order, `{ key }` read as `key: key`. Spreads, computed keys,
 * methods and accessors are skipped. Values are returned as written:
 * wrappers are not stripped.
 */
export function staticProperties(ts: TypeScript, object: ObjectLiteralExpression): StaticProperty[] {
	return object.properties.flatMap((property) => {
		if (ts.isShorthandPropertyAssignment(property)) {
			return [{ key: property.name.text, value: property.name }];
		}

		if (!ts.isPropertyAssignment(property)) {
			return [];
		}

		const key = staticKey(ts, property.name);
		if (key === null) {
			return [];
		}

		return [{ key, value: property.initializer }];
	});
}

function staticKey(ts: TypeScript, name: PropertyName): string | null {
	if (ts.isIdentifier(name) || ts.isStringLiteral(name)) {
		return name.text;
	}

	return null;
}
