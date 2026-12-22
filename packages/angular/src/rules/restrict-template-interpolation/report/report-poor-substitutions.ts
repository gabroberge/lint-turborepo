import type { Context } from "@oxlint/plugins";

import { rendersAs } from "../../../stringification";
import type { TemplateContext } from "../../../workspace";
import { reportComponentFindings } from "../../../workspace";
import { poorSubstitutions } from "../substitutions/poor-substitutions";
import { remedyFor } from "./remedy-for";

/**
 * Report each expression that a template converts to a string that is not
 * useful text, where the linted file writes it. One that is poor for only
 * some of the components sharing a template file names them.
 */
export function reportPoorSubstitutions(context: Context, contexts: readonly TemplateContext[]): void {
	reportComponentFindings(context, contexts, poorSubstitutions, (substitution) => ({
		data: {
			place: substitution.place,
			remedy: remedyFor(substitution.kinds),
			renders: rendersAs(substitution.kinds),
			type: substitution.type
		},
		messageId: "poorText",
		span: substitution.span
	}));
}
