import type { NgtscProgram } from "@angular/compiler-cli";
import type ts from "typescript";

import { angularCompiler } from "./angular-compiler";

/** What the compilation scope of a component allows in its template. */
export interface ComponentScope {
	/** The names of its schemas, such as `custom-elements` for `CUSTOM_ELEMENTS_SCHEMA`. */
	schemas: readonly string[];
}

/**
 * The compilation scope of a component: its own when it is standalone, that
 * of its NgModule otherwise. `null` when Angular could not resolve it in
 * full, as for an import it cannot evaluate: the directives it applies may
 * then miss some of those the component imports.
 */
export function componentScope(program: NgtscProgram, component: ts.ClassDeclaration): ComponentScope | null {
	const typeChecker = program.compiler.getTemplateTypeChecker();
	const metadata = program.compiler.getMeta(component);
	if (metadata?.kind !== angularCompiler().ngc.MetaKind.Directive || metadata.isPoisoned) {
		return null;
	}

	if (metadata.isStandalone) {
		return { schemas: (metadata.schemas ?? []).map((schema) => schema.name) };
	}

	const ngModule = typeChecker.getOwningNgModule(component);
	if (ngModule === null) {
		return null;
	}

	const moduleMetadata = typeChecker.getNgModuleMetadata(ngModule);
	if (moduleMetadata === null || moduleMetadata.isPoisoned) {
		return null;
	}

	return { schemas: moduleMetadata.schemas.map((schema) => schema.name) };
}
