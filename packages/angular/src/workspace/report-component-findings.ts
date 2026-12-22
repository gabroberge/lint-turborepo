import type { Context } from "@oxlint/plugins";

import type { TemplateContext } from "./compiler/template-context";
import { componentFindings } from "./component-findings";
import { componentList } from "./component-list";
import { spanLocation } from "./span-location";
import type { TemplateSpan } from "./template-span";

/** How a rule reports a finding of a template context. */
export interface FindingReport {
	/** The data of the message. The components are added as `components`. */
	data?: Record<string, string>;
	/** A fix, applied only when the finding holds in every component that writes its span. */
	fix?: Diagnostic["fix"];
	/**
	 * The message of a finding that holds in every component that writes its
	 * span. The rule declares a second message under this name followed by
	 * `InComponents`, for a finding that holds in only some of them.
	 */
	messageId: string;
	/** Where the linted file writes what is reported. */
	span: TemplateSpan;
}

type Diagnostic = Parameters<Context["report"]>[0];

/**
 * Report what `find` finds in the template contexts, each span once, as
 * `reportOf` describes it. A finding that holds for only some of the
 * components sharing a template is reported with the `InComponents` message
 * and without its fix, since the fix would change the others.
 */
export function reportComponentFindings<Finding>(
	context: Context,
	contexts: readonly TemplateContext[],
	find: (context: TemplateContext) => readonly Finding[],
	reportOf: (finding: Finding) => FindingReport
): void {
	const findings = componentFindings(contexts, find, (finding) => reportOf(finding).span);

	for (const { components, everywhere, finding } of findings) {
		const report = reportOf(finding);
		const data = { ...report.data, components: componentList(components) };
		const loc = spanLocation(context.sourceCode, report.span);

		if (!everywhere) {
			context.report({ data, loc, messageId: `${report.messageId}InComponents` });

			continue;
		}

		if (report.fix === undefined) {
			context.report({ data, loc, messageId: report.messageId });

			continue;
		}

		context.report({ data, fix: report.fix, loc, messageId: report.messageId });
	}
}
