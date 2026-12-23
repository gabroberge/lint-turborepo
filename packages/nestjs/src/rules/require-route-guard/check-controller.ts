import type { Context, ESTree } from "@oxlint/plugins";

import type { RouteHandler } from "../../controller-routes";
import { unguardedHandlers } from "./handler/unguarded-handlers";
import { servedVerdict } from "./served-verdict";

export function checkController(context: Context, node: ESTree.Class, accepted: ReadonlySet<string>): void {
	const handlers = unguardedHandlers(context.sourceCode, node, accepted);
	if (handlers.length === 0) {
		return;
	}

	const verdict = servedVerdict(context, node);

	// Without an application to judge by, the file is read alone: it may not show the guards of a base class.
	if (verdict.kind === "unserved" && node.superClass === null) {
		reportEach(context, handlers, "noGuard", {});
	}

	if (verdict.kind !== "uncovered") {
		return;
	}

	const [application, ...others] = verdict.applications;
	if (application !== undefined && others.length === 0) {
		reportEach(context, handlers, "noGuardInApplication", { application });

		return;
	}

	const applications = verdict.applications.map((name) => `\`${name}\``).join(", ");

	reportEach(context, handlers, "noGuardInApplications", { applications });
}

function reportEach(
	context: Context,
	handlers: readonly RouteHandler[],
	messageId: string,
	data: Record<string, string>
): void {
	for (const handler of handlers) {
		context.report({
			data: { ...data, handler: context.sourceCode.getText(handler.node.key) },
			messageId,
			node: handler.node.key
		});
	}
}
