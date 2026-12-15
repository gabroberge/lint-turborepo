import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { analysisFor, lazy, unresolvableImportMessage } from "../../analysis";
import { encapsulationViolations } from "../../encapsulation";
import { sheriffVisitor } from "../../rule";

export function lint(context: Context): VisitorWithHooks {
	const analysis = lazy(() => analysisFor(context.filename, context.sourceCode.text));
	const violations = lazy(() => encapsulationViolations(analysis()));

	return sheriffVisitor(context, "Deep Import", (importCommand) => {
		const isViolation = violations().has(importCommand);
		const unresolvable = unresolvableImportMessage(analysis().imports(), importCommand);

		if (unresolvable !== undefined || !isViolation) {
			return unresolvable;
		}

		return "Deep import is not allowed. Use the module's index.ts or path.";
	});
}
