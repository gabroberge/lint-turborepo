import type { WorkspaceFiles } from "../files/workspace-files";
import type { AngularProject } from "./angular-project";
import { angularProject } from "./angular-project";

/** The project of a tsconfig file: the same one each time it is asked for. */
export type WorkspaceProjects = (tsconfig: string) => AngularProject;

/** The projects of a workspace over `files`, each created when it is first asked for and kept. */
export function workspaceProjects(files: WorkspaceFiles): WorkspaceProjects {
	const projects = new Map<string, AngularProject>();

	return (tsconfig) => {
		let project = projects.get(tsconfig);

		if (project === undefined) {
			project = angularProject(tsconfig, files);
			projects.set(tsconfig, project);
		}

		return project;
	};
}
