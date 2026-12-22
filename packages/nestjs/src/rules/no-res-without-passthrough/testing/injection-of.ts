import { callExpression, identifier } from "@gabroberge/oxlint-testing";

import type { ResponseInjection } from "../../../response-injection";

/** An injection by `decorator` into the parameter `parameter`. */
export function injectionOf(
	decorator: ResponseInjection["decorator"],
	parameter: string,
	passthrough: ResponseInjection["passthrough"] = "off"
): ResponseInjection {
	return { call: callExpression(identifier(decorator)), decorator, parameter, passthrough };
}
