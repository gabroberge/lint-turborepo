import type { ParseSourceSpan } from "@angular/compiler";

import type { TemplateSpan } from "./template-span";

/** The stretch of the linted file that Angular's span of a template node covers. */
export function parseSpan(span: ParseSourceSpan): TemplateSpan {
	return { end: span.end.offset, start: span.start.offset };
}
