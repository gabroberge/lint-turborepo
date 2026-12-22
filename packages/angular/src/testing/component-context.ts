import type { TemplateContext } from "../workspace";
import { sharedWorkspace } from "../workspace";

export interface ComponentContext {
	/** The component file, as linted. */
	code: string;
	context: TemplateContext;
}

/**
 * The template context of the first component of `code`, linted as the
 * TypeScript file `file` in place of its content on disk. Throws when the
 * project of `file` gives the code no context.
 */
export function componentContext(code: string, file: string): ComponentContext {
	const [context] = sharedWorkspace().templateContexts(file, code);

	if (context === undefined) {
		throw new Error(`The project gives no context for a component of ${file}`);
	}

	return { code, context };
}
