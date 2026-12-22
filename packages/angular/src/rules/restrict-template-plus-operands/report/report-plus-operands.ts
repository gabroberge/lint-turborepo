import type { Context } from "@oxlint/plugins";

import { remedyFor, rendersAs } from "../../../stringification";
import type { TemplateContext } from "../../../workspace";
import { reportComponentFindings } from "../../../workspace";
import { plusFindings } from "../findings/plus-findings";

const MESSAGE_IDS = { any: "anyOperand", poor: "poorOperand" } as const;

/**
 * Report each operand of a `+` that does not make an unambiguous addition
 * or concatenation, where the linted file writes it. One that is ambiguous
 * for only some of the components sharing a template file names them.
 */
export function reportPlusOperands(context: Context, contexts: readonly TemplateContext[]): void {
	reportComponentFindings(context, contexts, plusFindings, (finding) => ({
		data: { remedy: remedyFor(finding.poor), renders: rendersAs(finding.poor), type: finding.type },
		messageId: MESSAGE_IDS[finding.kind],
		span: finding.span
	}));
}
