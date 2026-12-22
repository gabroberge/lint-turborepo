import type { TemplateContext } from "../../../workspace";
import { componentSource } from "./component-source";
import { templateContexts } from "./template-contexts";

export interface InlineContext {
	/** The component file, as linted. */
	code: string;
	context: TemplateContext;
}

/** The template context of the component of the fixture project, written with `template` inline. */
export function inlineContext(template: string): InlineContext {
	const code = componentSource(`template: \`${template}\``);
	const [context] = templateContexts("component.ts", code);

	if (context === undefined) {
		throw new Error("The fixture project gives no context for its component");
	}

	return { code, context };
}
