import { candidateContexts } from "./candidate-contexts";
import type { TemplateContext } from "./compiler/template-context";
import { workspaceFiles } from "./files/workspace-files";
import { workspaceProjects } from "./project/workspace-projects";

export interface AngularWorkspace {
	/**
	 * The template contexts of `file`, linted with the content `text`: one
	 * per component that uses a template file, or one per component a
	 * TypeScript file declares. Empty when no project gives the file a
	 * component.
	 */
	templateContexts: (file: string, text: string) => TemplateContext[];
}

/**
 * A workspace of Angular projects, each compiled by Angular's own compiler
 * once and kept for the life of the workspace. A file read from disk is
 * trusted for `diskCheckInterval` milliseconds before its modification time
 * is read again.
 */
export function angularWorkspace(diskCheckInterval: number): AngularWorkspace {
	const files = workspaceFiles(diskCheckInterval);
	const projects = workspaceProjects(files);

	return {
		templateContexts(file, text) {
			files.lint(file, text);

			// A file no project holds may have been created since the projects were read.
			return candidateContexts(file, projects, false) ?? candidateContexts(file, projects, true) ?? [];
		}
	};
}
