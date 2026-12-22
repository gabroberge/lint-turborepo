import type { HttpMethod } from "../../../order-routes";

/**
 * The status Nest answers with for a handler that declares none: `201` under
 * `@Post()`, `200` under any other HTTP method decorator. Under `@All()` it
 * is `200` whatever the method of the request.
 */
export function defaultStatus(method: HttpMethod): number {
	if (method === "POST") {
		return 201;
	}

	return 200;
}
