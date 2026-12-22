import type { NgtscProgram } from "@angular/compiler-cli";
import { classDeclarations } from "@gabroberge/typescript-ast";

import { angularCompiler } from "./angular-compiler";
import { componentFileNodes } from "./component-file-nodes";
import type { TemplateContext } from "./template-context";
import { templateContext } from "./template-context";

/** One template context per component the TypeScript file declares. `null` when the program does not hold the file. */
export function componentFileContexts(program: NgtscProgram, file: string): TemplateContext[] | null {
	const sourceFile = program.compiler.getCurrentProgram().getSourceFile(file);
	if (sourceFile === undefined) {
		return null;
	}

	const contexts: TemplateContext[] = [];

	for (const declaration of classDeclarations(angularCompiler().ts, sourceFile)) {
		const nodes = componentFileNodes(program, declaration);
		if (nodes !== null) {
			contexts.push(templateContext(program, declaration, nodes));
		}
	}

	return contexts;
}
