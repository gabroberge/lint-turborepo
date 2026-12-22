import type { RouteHandler, RoutePath } from "../../../controller-routes";
import { pathParameters } from "../../../controller-routes";
import { routeText } from "./route-text";

export interface RouteParameters {
	/** The parameters of the prefixes and of the handler's paths, each once. */
	names: string[];
	/** Every route the handler is reached by, each once. */
	routes: string[];
}

/**
 * The parameters a handler can receive under the controller `prefixes`, or
 * `null` when they cannot all be known: a prefix or a path is unresolved, or
 * has a wildcard without a name.
 */
export function routeParameters(prefixes: readonly RoutePath[], handler: RouteHandler): RouteParameters | null {
	const prefixValues = resolvedValues(prefixes);
	const pathValues = resolvedValues(handler.routes.flatMap((route) => route.paths));
	if (prefixValues === null || pathValues === null) {
		return null;
	}

	const parameters = [...prefixValues, ...pathValues].map((value) => pathParameters(value));
	if (parameters.some((declared) => declared.unnamed)) {
		return null;
	}

	const names = parameters.flatMap((declared) => declared.names);
	const routes = prefixValues.flatMap((prefix) => pathValues.map((path) => routeText(prefix, path)));

	return { names: [...new Set(names)], routes: [...new Set(routes)] };
}

function resolvedValues(paths: readonly RoutePath[]): string[] | null {
	const values: string[] = [];

	for (const path of paths) {
		if (path.kind === "unresolved") {
			return null;
		}

		values.push(path.value);
	}

	return values;
}
