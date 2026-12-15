import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { analysisFor, lazy, unresolvableImportMessage } from "../analysis";
import type { ModuleInfo } from "../module";
import { sheriffVisitor } from "../rule";
import { encapsulationViolations } from "./encapsulation-violations";

/** The message for an import that breaks the encapsulation of `module`. */
type EncapsulationMessage = (importCommand: string, module: ModuleInfo) => string;

/**
 * The visitor of a rule that reports the imports breaking another module's encapsulation.
 *
 * An unresolvable import is reported with its own message, whether or not it breaks encapsulation.
 */
export function encapsulationVisitor(
	context: Context,
	ruleName: string,
	violationMessage: EncapsulationMessage
): VisitorWithHooks {
	const analysis = lazy(() => analysisFor(context.filename, context.sourceCode.text));
	const violations = lazy(() => encapsulationViolations(analysis()));

	return sheriffVisitor(context, ruleName, (importCommand) => {
		const module = violations().get(importCommand);
		const unresolvable = unresolvableImportMessage(analysis().imports(), importCommand);

		if (unresolvable !== undefined || module === undefined) {
			return unresolvable;
		}

		return violationMessage(importCommand, module);
	});
}
