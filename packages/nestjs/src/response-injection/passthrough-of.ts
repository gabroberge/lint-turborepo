import { staticProperties, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

/**
 * What a `@Res()` call says about `passthrough`:
 * - `on`: the options object sets it to `true`;
 * - `off`: no options, or an object that does not set it or sets it to `false`;
 * - `unknown`: the options, or the value, cannot be read from the call.
 */
export type Passthrough = "off" | "on" | "unknown";

/** The `passthrough` of the options a `@Res()` or `@Response()` call is given. */
export function passthroughOf(call: ESTree.CallExpression): Passthrough {
	const [options] = call.arguments;
	if (options === undefined) {
		return "off";
	}

	if (options.type === "SpreadElement") {
		return "unknown";
	}

	const object = unwrapExpression(options);
	if (object.type !== "ObjectExpression") {
		return "unknown";
	}

	const properties = staticProperties(object);
	if (properties.length !== object.properties.length) {
		return "unknown";
	}

	const passthrough = properties.find((property) => property.key === "passthrough");
	if (passthrough === undefined) {
		return "off";
	}

	return flag(unwrapExpression(passthrough.value));
}

function flag(value: ESTree.Expression): Passthrough {
	if (value.type !== "Literal" || typeof value.value !== "boolean") {
		return "unknown";
	}

	if (value.value) {
		return "on";
	}

	return "off";
}
