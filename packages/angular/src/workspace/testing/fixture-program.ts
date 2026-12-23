import type { NgtscProgram } from "@angular/compiler-cli";
import { dependencySourceFiles, projectHost, workspaceFiles } from "@gabroberge/typescript-workspace";

import { angularCompiler } from "../compiler/angular-compiler";
import { projectConfiguration } from "../compiler/project-configuration";
import { typeCheckedProgram } from "../compiler/type-checked-program";
import { workspaceFixture } from "./workspace-fixture";

let program: NgtscProgram | undefined;

/** The program of the workspace fixture's `tsconfig.app.json`, compiled once for the specs that share a process. */
export function fixtureProgram(): NgtscProgram {
	if (program === undefined) {
		const configuration = projectConfiguration(`${workspaceFixture}/tsconfig.app.json`);
		const host = projectHost(
			angularCompiler().ts,
			configuration.options,
			workspaceFiles(0),
			dependencySourceFiles()
		);

		program = typeCheckedProgram(configuration, host.compilerHost, undefined);
	}

	return program;
}
