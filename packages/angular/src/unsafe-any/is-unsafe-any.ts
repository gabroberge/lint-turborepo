import type { AST } from "@angular/compiler";
import { isAny } from "@gabroberge/typescript-ast";

import type { TemplateContext } from "../workspace";
import { isExplicitAny } from "./is-explicit-any";

/**
 * Whether Angular types the expression `any`, and the template did not write
 * that `any` with `$any(…)`. A name that Angular could not resolve is not
 * `any`: the compiler reports it.
 */
export function isUnsafeAny(context: TemplateContext, expression: AST): boolean {
	const type = context.typeOf(expression);
	if (type === null) {
		return false;
	}

	return isAny(context.checker, type) && !isExplicitAny(expression);
}
