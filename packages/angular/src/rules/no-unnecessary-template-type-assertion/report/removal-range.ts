import type { TemplateSpan } from "../../../workspace";

/**
 * The range of the `!` that ends the span of an assertion, or `null` when
 * the linted text holds no `!` there: the offsets of a template written with
 * escapes do not map back to the string of the component file.
 */
export function removalRange(text: string, span: TemplateSpan): [number, number] | null {
	if (text[span.end - 1] !== "!") {
		return null;
	}

	return [span.end - 1, span.end];
}
