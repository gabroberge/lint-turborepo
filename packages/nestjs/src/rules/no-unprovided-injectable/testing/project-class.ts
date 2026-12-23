import { classDeclarations } from "@gabroberge/typescript-ast";
import { typescriptWorkspace } from "@gabroberge/typescript-workspace";
import { readFileSync } from "node:fs";
import ts from "typescript";

import type { ProgramReader } from "../../../module-metadata";
import type { FixtureProject } from "./project-file";
import { projectFile } from "./project-file";

export interface ProjectClass {
	/** The name of the class, in the program of the project that holds its file. */
	name: ts.Identifier;
	reader: ProgramReader;
}

/**
 * The class `name` that the file at `path` of the fixture `project`
 * declares, with a reader of the program a new workspace gives for that
 * file. Throws when there is none.
 */
export function projectClass(project: FixtureProject, path: string, name: string): ProjectClass {
	const file = projectFile(project, path);
	const program = typescriptWorkspace(() => ts, 0).program(file, readFileSync(file, "utf8"));
	const sourceFile = program?.getSourceFile(file);
	if (program === null || sourceFile === undefined) {
		throw new Error(`projectClass: no project holds ${file}`);
	}

	const declaration = classDeclarations(ts, sourceFile).find((candidate) => candidate.name?.text === name);
	if (declaration?.name === undefined) {
		throw new Error(`projectClass: ${path} declares no class ${name}`);
	}

	return { name: declaration.name, reader: { checker: program.getTypeChecker(), program, ts } };
}
