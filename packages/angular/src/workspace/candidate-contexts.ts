import type { TemplateContext } from "./compiler/template-context";
import { templateContexts } from "./compiler/template-contexts";
import { candidateConfigs } from "./project/candidate-configs";
import type { WorkspaceProjects } from "./project/workspace-projects";

/**
 * The template contexts of `file` in the first of its candidate projects
 * that holds it. With `onlyWithNewFiles`, only the projects whose list of
 * files changed on disk are tried. `null` when none holds the file.
 */
export function candidateContexts(
	file: string,
	projects: WorkspaceProjects,
	onlyWithNewFiles: boolean
): TemplateContext[] | null {
	for (const tsconfig of candidateConfigs(file)) {
		const project = projects(tsconfig);
		if (onlyWithNewFiles && !project.reloadRoots()) {
			continue;
		}

		const program = project.program();
		if (program === null) {
			continue;
		}

		const contexts = templateContexts(program, file);
		if (contexts !== null) {
			return contexts;
		}
	}

	return null;
}
