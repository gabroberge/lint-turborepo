import { pathIdentity } from "../path/path-identity";
import type { ResolvedRoutePath } from "../path/route-path";
import type { RouteVersion } from "../version/route-version";
import type { HandlerRoute, RouteHandler } from "./route-handler";

/** One combination of HTTP method, path and version a handler answers. */
export interface RouteIdentity {
	/** Equal for two routes of a controller that answer the same requests. */
	key: string;
	path: ResolvedRoutePath;
	route: HandlerRoute;
}

/**
 * The routes a handler answers, one per HTTP method decorator, resolved path
 * and version, in source order. A handler without a version has one identity
 * per method and path. Two identities of one controller with the same `key`
 * answer the same requests: same method, same path up to its slashes and the
 * names of its parameters, same version.
 *
 * An unresolved path has no identity, and neither has any route of a handler
 * whose version is unresolved.
 */
export function routeIdentities(handler: RouteHandler): RouteIdentity[] {
	const versions = versionValues(handler.version);

	return handler.routes.flatMap((route) =>
		route.paths.flatMap((path) => {
			if (path.kind === "unresolved") {
				return [];
			}

			return versions.map((version) => ({
				key: JSON.stringify([route.method, pathIdentity(path.value), version]),
				path,
				route
			}));
		})
	);
}

function versionValues(version: RouteVersion | null): (string | null)[] {
	if (version === null) {
		return [null];
	}

	if (version.kind === "unresolved") {
		return [];
	}

	return version.values;
}
