import type { NgtscProgram } from "@angular/compiler-cli";

import { projectConfiguration } from "../compiler/project-configuration";
import { typeCheckedProgram } from "../compiler/type-checked-program";
import { workspaceFiles } from "../files/workspace-files";
import { projectHost } from "../project/project-host";
import { workspaceFixture } from "./workspace-fixture";

let program: NgtscProgram | undefined;

/** The program of the workspace fixture's `tsconfig.app.json`, compiled once for the specs that share a process. */
export function fixtureProgram(): NgtscProgram {
	if (program === undefined) {
		const configuration = projectConfiguration(`${workspaceFixture}/tsconfig.app.json`);
		const host = projectHost(configuration.options, workspaceFiles(0));

		program = typeCheckedProgram(configuration, host.compilerHost, undefined);
	}

	return program;
}
