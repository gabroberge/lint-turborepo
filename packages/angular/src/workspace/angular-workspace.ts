import { projectWorkspace } from "@gabroberge/typescript-workspace";

import { angularProjectCompiler } from "./angular-project-compiler";
import type { TemplateContext } from "./compiler/template-context";
import { templateContexts } from "./compiler/template-contexts";

export interface AngularWorkspace {
	/**
	 * Drop the source files of dependencies that no project the workspace
	 * has now ever read. Nothing else drops them: they outlive the projects.
	 */
	forgetUnusedDependencies: () => void;
	/**
	 * Drop the project of the tsconfig file `tsconfig`, with its program,
	 * when the workspace has one. The source files of its dependencies stay,
	 * and the project is compiled again if a file needs it later.
	 */
	releaseProject: (tsconfig: string) => void;
	/**
	 * Drop every project, with its program, and every unsaved buffer: the
	 * next lint compiles its project from the files on disk. The source files
	 * of dependencies stay.
	 */
	reset: () => void;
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
 * once and kept until its tsconfig file no longer exists or it is
 * released. A file read from disk is trusted for `diskCheckInterval`
 * milliseconds before its modification time is read again.
 */
export function angularWorkspace(diskCheckInterval: number): AngularWorkspace {
	const workspace = projectWorkspace(angularProjectCompiler, diskCheckInterval);

	return {
		forgetUnusedDependencies: workspace.forgetUnusedDependencies,
		releaseProject: workspace.releaseProject,
		reset: workspace.reset,
		templateContexts: (file, text) =>
			workspace.inProject(file, text, (program) => templateContexts(program, file)) ?? []
	};
}
