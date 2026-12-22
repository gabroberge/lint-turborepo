import type { ESTree, SourceCode } from "@oxlint/plugins";

import type { ControllerOptions } from "./controller/controller-options";
import { declaredOptions } from "./controller/declared-options";
import { commonDecorator } from "./decorator/common-decorator";
import { memberHandler } from "./handler/member-handler";
import type { RouteHandler } from "./handler/route-handler";

/** The routes a controller class declares: `prefixes` and `version` come from `@Controller`. */
export interface ControllerRoutes extends ControllerOptions {
	/** The handlers of the class body, in source order. */
	handlers: RouteHandler[];
}

/**
 * The routes of a class decorated with `@Controller` from `@nestjs/common`,
 * or `null` for any other class. Reads what the class itself declares, in
 * this file: every path is either resolved or marked `unresolved`, so one
 * path that cannot be read hides neither the other paths of its decorator nor
 * the other handlers. Inherited handlers and prefixes added elsewhere
 * (`setGlobalPrefix`, `RouterModule`, URI versioning) are not part of it.
 *
 * Resolves names in scope: call it while visiting.
 */
export function controllerRoutes(sourceCode: SourceCode, node: ESTree.Class): ControllerRoutes | null {
	const controller = commonDecorator(sourceCode, node.decorators, "Controller");
	if (controller === null) {
		return null;
	}

	const { prefixes, version } = declaredOptions(sourceCode, controller.arguments);
	const handlers = node.body.body.flatMap((member) => {
		const handler = memberHandler(sourceCode, member, version);
		if (handler === null) {
			return [];
		}

		return [handler];
	});

	return { handlers, prefixes, version };
}
