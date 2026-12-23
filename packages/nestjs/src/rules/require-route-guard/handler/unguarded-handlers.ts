import type { ESTree, SourceCode } from "@oxlint/plugins";

import type { RouteHandler } from "../../../controller-routes";
import { controllerRoutes } from "../../../controller-routes";
import { declaresGuard } from "../guard/declares-guard";

/**
 * The HTTP handlers of a controller class that the file shows no guard for:
 * neither the handler nor the class declares one. None for a class that is
 * not a controller, and for one that declares a guard itself.
 *
 * Resolves names in scope: call it while visiting.
 */
export function unguardedHandlers(
	sourceCode: SourceCode,
	node: ESTree.Class,
	accepted: ReadonlySet<string>
): RouteHandler[] {
	if (declaresGuard(sourceCode, node.decorators, accepted)) {
		return [];
	}

	const handlers = controllerRoutes(sourceCode, node)?.handlers ?? [];

	return handlers.filter((handler) => !declaresGuard(sourceCode, handler.node.decorators, accepted));
}
