import type { NgtscProgram } from "@angular/compiler-cli";

import { projectConfiguration } from "../compiler/project-configuration";
import { typeCheckedProgram } from "../compiler/type-checked-program";
import type { WorkspaceFiles } from "../files/workspace-files";
import { projectHost } from "./project-host";
import { sameNames } from "./same-names";

export interface ConfiguredProject {
	/**
	 * Angular's program for the project, up to date with the files of the
	 * workspace. `null` for a tsconfig file without files of its own, such as
	 * one that only references other projects.
	 */
	program: () => NgtscProgram | null;
	/**
	 * Read the tsconfig file's list of files again: a file created since the
	 * last read is not part of the project yet. Gives whether the list changed.
	 */
	reloadRoots: () => boolean;
}

/**
 * The project of a tsconfig file, with the compiler options the file has
 * now. Its program is built on first use, then rebuilt from the previous one
 * on a change. Throws when the tsconfig file cannot be used.
 */
export function configuredProject(tsconfig: string, files: WorkspaceFiles): ConfiguredProject {
	let configuration = projectConfiguration(tsconfig);
	const host = projectHost(configuration.options, files);
	let current: NgtscProgram | undefined;
	let rootsChanged = false;

	return {
		program() {
			if (configuration.rootNames.length === 0) {
				return null;
			}

			const filesChanged = host.forgetChangedFiles();

			if (current === undefined || filesChanged || rootsChanged) {
				current = typeCheckedProgram(configuration, host.compilerHost, current);
				rootsChanged = false;
			}

			return current;
		},
		reloadRoots() {
			const reloaded = projectConfiguration(tsconfig);
			if (sameNames(reloaded.rootNames, configuration.rootNames)) {
				return false;
			}

			configuration = { options: configuration.options, rootNames: reloaded.rootNames };
			rootsChanged = true;

			return true;
		}
	};
}
