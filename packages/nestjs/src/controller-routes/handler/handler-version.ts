import type { ESTree, SourceCode } from "@oxlint/plugins";

import { commonDecorator } from "../decorator/common-decorator";
import type { RouteVersion } from "../version/route-version";
import { routeVersion } from "../version/route-version";

/** The version of a handler: its own `@Version`, which replaces the controller's, otherwise the controller's. */
export function handlerVersion(
	sourceCode: SourceCode,
	method: ESTree.MethodDefinition,
	controllerVersion: RouteVersion | null
): RouteVersion | null {
	const version = commonDecorator(sourceCode, method.decorators, "Version");
	if (version === null) {
		return controllerVersion;
	}

	return routeVersion(version.arguments[0]);
}
