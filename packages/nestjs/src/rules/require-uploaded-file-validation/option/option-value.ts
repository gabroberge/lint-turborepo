import { staticProperties, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

/**
 * The value an options object gives a key, without its wrappers, or:
 * - `absent`: there is no object, or an object read in full that has no such key;
 * - `unknown`: the object is not written in place, or has a spread, a computed
 *   key or a method that may set the key.
 */
type OptionValue = ESTree.Expression | "absent" | "unknown";

/** The value of `key` in `options`, an argument or a property value expected to be an options object. */
export function optionValue(options: ESTree.Argument | undefined, key: string): OptionValue {
	if (options === undefined) {
		return "absent";
	}

	if (options.type === "SpreadElement") {
		return "unknown";
	}

	const object = unwrapExpression(options);
	if (object.type !== "ObjectExpression") {
		return "unknown";
	}

	const properties = staticProperties(object);

	const property = properties.findLast((candidate) => candidate.key === key);
	if (property !== undefined) {
		return unwrapExpression(property.value);
	}

	if (properties.length !== object.properties.length) {
		return "unknown";
	}

	return "absent";
}
