import type { ESTree, SourceCode } from "@oxlint/plugins";

import { nestDecorator } from "../../nest-decorator";
import { httpMethodFromDecoratorName } from "../decorator/http-method-from-decorator-name";
import { NEST_COMMON } from "../decorator/nest-common";
import { routePaths } from "../path/route-paths";
import type { HandlerRoute } from "./route-handler";

/** The route a decorator declares when it is an HTTP method decorator of `@nestjs/common`, or `null`. */
export function handlerRoute(sourceCode: SourceCode, decorator: ESTree.Decorator): HandlerRoute | null {
	const resolved = nestDecorator(sourceCode, decorator);
	if (resolved?.package !== NEST_COMMON) {
		return null;
	}

	const method = httpMethodFromDecoratorName(resolved.name);
	if (method === null) {
		return null;
	}

	return { decorator, method, paths: routePaths(sourceCode, resolved.arguments[0]) };
}
