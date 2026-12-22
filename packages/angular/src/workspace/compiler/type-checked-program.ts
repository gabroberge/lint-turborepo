import type { CompilerHost, NgtscProgram } from "@angular/compiler-cli";

import { angularCompiler } from "./angular-compiler";
import type { ProjectConfiguration } from "./project-configuration";

/**
 * Angular's program for a project, with every template type-checked. Given
 * the `previous` program of the project, only what changed since is analysed
 * and type-checked again.
 */
export function typeCheckedProgram(
	configuration: ProjectConfiguration,
	host: CompilerHost,
	previous: NgtscProgram | undefined
): NgtscProgram {
	const options = {
		...configuration.options,
		// A component being edited often has an error: its template is still type-checked, with what Angular resolved.
		_compilePoisonedComponents: true,
		// Angular keeps its template type checker for its language service, behind this option.
		_enableTemplateTypeChecker: true,
		// Rules read types and report no diagnostics: the strictest checks give the most precise types.
		strictTemplates: true
	};
	const program = new (angularCompiler().ngc.NgtscProgram)(configuration.rootNames, options, host, previous);

	// One pass over the program: a template asked for alone would be type-checked in a program of its own.
	program.compiler.getTemplateTypeChecker().generateAllTypeCheckBlocks();

	return program;
}
