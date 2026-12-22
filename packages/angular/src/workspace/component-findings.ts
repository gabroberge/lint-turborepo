import type { TemplateContext } from "./compiler/template-context";
import type { TemplateSpan } from "./template-span";

export interface ComponentFinding<Finding> {
	/** The components in which the rule finds it. */
	components: string[];
	/** Whether the rule finds it in every component that writes its span. */
	everywhere: boolean;
	/** What the rule found, as the first of `components` gives it. */
	finding: Finding;
}

/**
 * What `find` finds in the template contexts, each span once. Components
 * that share a template each read the same span: its finding is given once,
 * with the components in which `find` finds it. Of several findings of a
 * component at the same span, the first is kept.
 */
export function componentFindings<Finding>(
	contexts: readonly TemplateContext[],
	find: (context: TemplateContext) => readonly Finding[],
	spanOf: (finding: Finding) => TemplateSpan
): ComponentFinding<Finding>[] {
	const found = new Map<string, ComponentFinding<Finding>>();

	for (const context of contexts) {
		const spans = new Set<string>();

		for (const finding of find(context)) {
			const span = spanOf(finding);
			const key = `${String(span.start)}:${String(span.end)}`;
			if (spans.has(key)) {
				continue;
			}

			const entry = found.get(key) ?? { components: [], everywhere: false, finding };

			spans.add(key);
			entry.components.push(context.component);
			found.set(key, entry);
		}
	}

	return [...found.values()].map((entry) => {
		const span = spanOf(entry.finding);
		const writing = contexts.filter((context) => writes(context, span));

		return { ...entry, everywhere: entry.components.length === writing.length };
	});
}

/** Whether the nodes of the context write the span: those of a shared template do for each of its components. */
function writes(context: TemplateContext, span: TemplateSpan): boolean {
	return context.nodes.some(
		(node) => node.sourceSpan.start.offset <= span.start && span.end <= node.sourceSpan.end.offset
	);
}
