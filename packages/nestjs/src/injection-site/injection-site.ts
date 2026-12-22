import type { ESTree } from "@oxlint/plugins";

/** A place Nest may inject by type: a constructor parameter or a property. */
export interface InjectionSite {
	decorators: readonly ESTree.Decorator[];
	/** The parameter as written, modifiers and default value included, or the property. */
	node: ESTree.ParamPattern | ESTree.PropertyDefinition;
	target: "parameter" | "property";
	/** The annotated type, `null` without an annotation. */
	type: ESTree.TSType | null;
}
