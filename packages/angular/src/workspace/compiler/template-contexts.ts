import type { NgtscProgram } from "@angular/compiler-cli";

import { componentFileContexts } from "./component-file-contexts";
import type { TemplateContext } from "./template-context";
import { templateFileContexts } from "./template-file-contexts";

/**
 * The template contexts of `file` in `program`: one per component using a
 * template file, or one per component a TypeScript file declares. `null`
 * when the program has no component for the template file, or does not hold
 * the TypeScript file.
 */
export function templateContexts(program: NgtscProgram, file: string): TemplateContext[] | null {
	if (file.endsWith(".html")) {
		return templateFileContexts(program, file);
	}

	return componentFileContexts(program, file);
}
