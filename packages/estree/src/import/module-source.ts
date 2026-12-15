import type { ModuleSourceNode } from "./module-source-node";

/**
 * The module specifier of an import or re-export, when it is written as a string literal.
 *
 * `null` for an export without `from`, and for a dynamic import of any other expression, a template literal included.
 */
export function moduleSource(node: ModuleSourceNode): string | null {
	const { source } = node;

	if (source?.type !== "Literal" || typeof source.value !== "string") {
		return null;
	}

	return source.value;
}
