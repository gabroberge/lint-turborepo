import type { Context } from "@oxlint/plugins";

import type { TemplateSpan } from "./template-span";

export interface SpanLocation {
	end: Position;
	start: Position;
}

type Position = ReturnType<Context["sourceCode"]["getLocFromIndex"]>;

/** Where a rule reports what the linted file writes in `span`. */
export function spanLocation(sourceCode: Context["sourceCode"], span: TemplateSpan): SpanLocation {
	return {
		end: sourceCode.getLocFromIndex(span.end),
		start: sourceCode.getLocFromIndex(span.start)
	};
}
