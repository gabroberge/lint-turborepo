import { withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { classDeclarations } from "@gabroberge/typescript-ast";
import { dependencySourceFiles, projectHost, workspaceFiles } from "@gabroberge/typescript-workspace";

import { angularCompiler } from "../compiler/angular-compiler";
import { projectConfiguration } from "../compiler/project-configuration";
import type { TemplateContext } from "../compiler/template-context";
import { templateContext } from "../compiler/template-context";
import { typeCheckedProgram } from "../compiler/type-checked-program";
import { fixturesDir } from "./fixtures-dir";
import { projectFiles } from "./project-files";

/**
 * Calls `use` with the template context of the class `component` of a
 * project made of `files`, compiled as the workspace does. Throws without
 * that class in `panel.ts`.
 */
export function withTemplateContext<Result>(
	files: Readonly<Record<string, string>>,
	component: string,
	use: (context: TemplateContext) => Result
): Result {
	return withTemporaryDirectory(fixturesDir, projectFiles(files), (directory) => {
		const configuration = projectConfiguration(`${directory}/tsconfig.json`);
		const host = projectHost(
			angularCompiler().ts,
			configuration.options,
			workspaceFiles(0),
			dependencySourceFiles()
		);
		const program = typeCheckedProgram(configuration, host.compilerHost, undefined);
		const declaration = program
			.getTsProgram()
			.getSourceFiles()
			.filter((sourceFile) => sourceFile.fileName === `${directory}/panel.ts`)
			.flatMap((sourceFile) => classDeclarations(angularCompiler().ts, sourceFile))
			.find((candidate) => candidate.name?.text === component);
		if (declaration === undefined) {
			throw new Error(`panel.ts does not declare ${component}`);
		}

		const nodes = program.compiler.getTemplateTypeChecker().getTemplate(declaration) ?? [];

		return use(templateContext(program, declaration, nodes));
	});
}
