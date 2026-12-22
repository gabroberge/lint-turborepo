import type { TmplAstBoundAttribute } from "@angular/compiler";
import { BindingType } from "@angular/compiler";

import type { TemplateContext } from "../../../workspace";
import { compilerCli } from "../../../workspace";

const DOM_BINDING_TYPES = new Set([BindingType.Property, BindingType.Attribute, BindingType.Class, BindingType.Style]);

/**
 * Whether a binding of an element sets a property, an attribute, a class or
 * a style of the DOM element, rather than an input of a directive or
 * component, which Angular checks against the type of the input.
 */
export function isDomBinding(context: TemplateContext, binding: TmplAstBoundAttribute): boolean {
	if (!DOM_BINDING_TYPES.has(binding.type)) {
		return false;
	}

	return context.symbolOf(binding)?.kind !== compilerCli().SymbolKind.Input;
}
