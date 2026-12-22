import type { NgtscProgram } from "@angular/compiler-cli";

import { angularCompiler } from "./angular-compiler";
import type { TemplateContext } from "./template-context";
import { templateContext } from "./template-context";

/** One template context per component that uses the template file. `null` when no component of the program does. */
export function templateFileContexts(program: NgtscProgram, file: string): TemplateContext[] | null {
	const { ts } = angularCompiler();
	const typeChecker = program.compiler.getTemplateTypeChecker();
	const contexts: TemplateContext[] = [];

	for (const component of program.compiler.getComponentsWithTemplateFile(file)) {
		if (ts.isClassDeclaration(component)) {
			contexts.push(templateContext(program, component, typeChecker.getTemplate(component) ?? []));
		}
	}

	if (contexts.length === 0) {
		return null;
	}

	return contexts;
}
