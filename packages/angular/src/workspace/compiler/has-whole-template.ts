import type { NgtscProgram } from "@angular/compiler-cli";
import type ts from "typescript";

import { angularCompiler } from "./angular-compiler";

/**
 * Whether Angular parsed the whole template of the component: false for a
 * class without a template, a template file Angular could not read, which
 * it compiles as an empty template, and a template with a syntax error,
 * from which it recovers only part of the nodes.
 */
export function hasWholeTemplate(program: NgtscProgram, component: ts.ClassDeclaration): boolean {
	const { ngc } = angularCompiler();
	const typeChecker = program.compiler.getTemplateTypeChecker();
	const template = typeChecker.getTemplate(component);
	if (template === null) {
		return false;
	}

	const path = program.compiler.getDirectiveResources(component)?.template?.path ?? null;
	if (path !== null && template.length === 0) {
		return false;
	}

	const parseError = ngc.ngErrorCode(ngc.ErrorCode.TEMPLATE_PARSE_ERROR);

	return typeChecker.getDiagnosticsForComponent(component).every((diagnostic) => diagnostic.code !== parseError);
}
