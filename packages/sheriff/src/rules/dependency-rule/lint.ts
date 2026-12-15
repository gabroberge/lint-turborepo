import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { analysisFor, lazy, unresolvableImportMessage } from "../../analysis";
import { sheriffVisitor } from "../../rule";
import { dependencyViolations } from "./dependency-violations";

export function lint(context: Context): VisitorWithHooks {
	const analysis = lazy(() => analysisFor(context.filename, context.sourceCode.text));
	const violations = lazy(() => dependencyViolations(analysis()));

	return sheriffVisitor(context, "Dependency Rule", (importCommand) => {
		const messages = violations();

		if (messages === null) {
			return undefined;
		}

		return unresolvableImportMessage(analysis().imports(), importCommand) ?? messages.get(importCommand);
	});
}
