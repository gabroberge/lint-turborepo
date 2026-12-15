import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { analysisFor, lazy, unresolvableImportMessage } from "../../analysis";
import { encapsulationViolations } from "../../encapsulation";
import { sheriffVisitor } from "../../rule";
import { encapsulationMessage } from "./encapsulation-message";

export function lint(context: Context): VisitorWithHooks {
	const analysis = lazy(() => analysisFor(context.filename, context.sourceCode.text));
	const violations = lazy(() => encapsulationViolations(analysis()));

	return sheriffVisitor(context, "Encapsulation", (importCommand) => {
		const module = violations().get(importCommand);
		const unresolvable = unresolvableImportMessage(analysis().imports(), importCommand);

		if (unresolvable !== undefined || module === undefined) {
			return unresolvable;
		}

		return encapsulationMessage(importCommand, module);
	});
}
