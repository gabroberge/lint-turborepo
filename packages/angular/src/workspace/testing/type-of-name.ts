import type { TemplateContext } from "../compiler/template-context";
import { propertyReads } from "./property-reads";

/**
 * The type the context gives the first read of the property `name` in its
 * nodes, as TypeScript prints it, or `null` when it gives none. Throws when
 * the nodes do not read `name`.
 */
export function typeOfName(context: TemplateContext, name: string): string | null {
	const read = propertyReads(context.nodes).find((candidate) => candidate.name === name);
	if (read === undefined) {
		throw new Error(`${name} is not read in the template of ${context.component}`);
	}

	const type = context.typeOf(read);
	if (type === null) {
		return null;
	}

	return context.checker.typeToString(type);
}
