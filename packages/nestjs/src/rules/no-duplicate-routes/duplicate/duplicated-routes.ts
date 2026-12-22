import type { RouteHandler, RouteIdentity } from "../../../controller-routes";
import { routeIdentities } from "../../../controller-routes";

export interface DuplicatedRoute {
	/** The handler declared earlier that answers the route. */
	earlier: RouteHandler;
	/** The route of the later handler. */
	identity: RouteIdentity;
}

/**
 * For each handler that shares a route with a handler declared before it, the
 * first such route, in the order of `handlers`. Two routes of one handler are
 * not compared with each other.
 */
export function duplicatedRoutes(handlers: readonly RouteHandler[]): DuplicatedRoute[] {
	const answering = new Map<string, RouteHandler>();
	const duplicated: DuplicatedRoute[] = [];

	for (const handler of handlers) {
		const identities = routeIdentities(handler);

		for (const identity of identities) {
			const earlier = answering.get(identity.key);
			if (earlier !== undefined) {
				duplicated.push({ earlier, identity });

				break;
			}
		}

		for (const identity of identities) {
			if (!answering.has(identity.key)) {
				answering.set(identity.key, handler);
			}
		}
	}

	return duplicated;
}
