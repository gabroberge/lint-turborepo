import type { ESTree, SourceCode } from "@oxlint/plugins";

import { nestDecorator } from "../../../nest-decorator";
import type { HttpMethod } from "../../../order-routes";
import { httpMethodFromDecoratorName } from "./http-method-from-decorator-name";
import { NEST_COMMON } from "./nest-common";
import { parsePaths } from "./parse-paths";
import type { ParsedPaths } from "./parsed-paths";

export interface HttpRoute {
	method: HttpMethod;
	paths: ParsedPaths;
}

export function httpRouteFromDecorator(decorator: ESTree.Decorator, sourceCode: SourceCode): HttpRoute | null {
	const resolved = nestDecorator(sourceCode, decorator);
	if (resolved?.package !== NEST_COMMON) {
		return null;
	}

	const method = httpMethodFromDecoratorName(resolved.name);
	if (method === null) {
		return null;
	}

	return { method, paths: parsePaths(resolved.arguments) };
}
