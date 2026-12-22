import { callExpression, identifier } from "@gabroberge/oxlint-testing";

import type { ResponseInjection } from "../injection/response-injection";
import type { Passthrough } from "../passthrough/passthrough-of";

/** An injection by `decorator` into the parameter `parameter`. */
export function injectionOf(
	decorator: ResponseInjection["decorator"],
	parameter: string,
	passthrough: Passthrough = "off"
): ResponseInjection {
	return { call: callExpression(identifier(decorator)), decorator, parameter, passthrough };
}
