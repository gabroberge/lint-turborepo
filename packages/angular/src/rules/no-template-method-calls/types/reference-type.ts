import type { TmplAstReference } from "@angular/compiler";
import { TmplAstElement } from "@angular/compiler";
import type ts from "typescript";

import type { TemplateScope } from "./template-scope";

/**
 * A reference without a value is the element it sits on, unless a component
 * matches that element. With no directives to match, only a native element,
 * whose name has no dash, is taken as such.
 */
export function referenceType(reference: TmplAstReference, scope: TemplateScope): ts.Type | null {
	if (reference.value !== "") {
		return null;
	}

	const target = scope.bound.getReferenceTarget(reference);
	if (!(target instanceof TmplAstElement) || target.name.includes("-")) {
		return null;
	}

	return scope.elementType(target.name);
}
