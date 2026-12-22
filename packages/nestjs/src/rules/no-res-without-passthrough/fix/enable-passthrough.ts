import { endOf, staticProperties, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, Fix, Fixer } from "@oxlint/plugins";

const OPTIONS = "{ passthrough: true }";

/**
 * Set `passthrough: true` in a `@Res()` call whose passthrough is off: as a
 * new options object, as the first property of the one it has, or in place
 * of `false`.
 */
export function enablePassthrough(fixer: Fixer, call: ESTree.CallExpression): Fix {
	const options = optionsObject(call);
	if (options === null) {
		return fixer.insertTextBeforeRange([endOf(call) - 1, endOf(call)], OPTIONS);
	}

	const passthrough = staticProperties(options).find((property) => property.key === "passthrough");
	if (passthrough !== undefined) {
		return fixer.replaceText(passthrough.value, "true");
	}

	const [first] = options.properties;
	if (first === undefined) {
		return fixer.replaceText(options, OPTIONS);
	}

	return fixer.insertTextBefore(first, "passthrough: true, ");
}

function optionsObject(call: ESTree.CallExpression): ESTree.ObjectExpression | null {
	const [options] = call.arguments;
	if (options === undefined || options.type === "SpreadElement") {
		return null;
	}

	const object = unwrapExpression(options);
	if (object.type !== "ObjectExpression") {
		return null;
	}

	return object;
}
