import type { WorkspaceFiles } from "../files/workspace-files";
import { configFiles } from "./config-files";
import type { ConfiguredProject } from "./configured-project";
import { configuredProject } from "./configured-project";
import { stampedReads } from "./stamped-reads";

/**
 * The project of a tsconfig file, read again whenever that file or a file
 * it extends changes: its compiler options decide how every file compiles,
 * so the project then starts over. Both members throw while the tsconfig
 * file cannot be used.
 */
export type AngularProject = ConfiguredProject;

/** The project of `tsconfig` over the files of the workspace, configured on first use. */
export function angularProject(tsconfig: string, files: WorkspaceFiles): AngularProject {
	const configReads = stampedReads<true>((file) => files.stamp(file));
	let configured: ConfiguredProject | undefined;

	function upToDate(): ConfiguredProject {
		if (configReads.forgetChanged().size > 0) {
			configured = undefined;
		}

		if (configured === undefined) {
			configured = configuredProject(tsconfig, files);

			for (const file of configFiles(tsconfig)) {
				configReads.set(file, true);
			}
		}

		return configured;
	}

	return {
		program: () => upToDate().program(),
		reloadRoots: () => upToDate().reloadRoots()
	};
}
