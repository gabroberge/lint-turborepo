import { accessesThisDynamically, hasModifier } from "@gabroberge/typescript-ast";

import type { TemplateContext } from "../../../workspace";
import { typescript } from "../../../workspace";
import { extendedClasses } from "./extended-classes";

/**
 * Whether the rule sees every use of the private and protected members of
 * the component: the class is not `abstract`, no class of the project
 * extends it, it reads no `this[key]` with a key that names no member
 * statically, and Angular parsed its whole template.
 */
export function isClosedClass(context: TemplateContext): boolean {
	const ts = typescript();
	const { declaration } = context;

	return (
		!hasModifier(ts, declaration, ts.SyntaxKind.AbstractKeyword) &&
		!extendedClasses(context).has(declaration) &&
		!accessesThisDynamically(ts, declaration) &&
		context.hasWholeTemplate()
	);
}
