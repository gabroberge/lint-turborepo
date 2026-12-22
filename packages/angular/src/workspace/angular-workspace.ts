import { projectWorkspace } from "@gabroberge/typescript-workspace";

import { angularProjectCompiler } from "./angular-project-compiler";
import type { TemplateContext } from "./compiler/template-context";
import { templateContexts } from "./compiler/template-contexts";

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
	const workspace = projectWorkspace(angularProjectCompiler, diskCheckInterval);

	return {
		templateContexts: (file, text) =>
			workspace.inProject(file, text, (program) => templateContexts(program, file)) ?? []
	};
}
