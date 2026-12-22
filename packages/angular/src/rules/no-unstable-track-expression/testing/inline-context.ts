import { componentContext } from "../../../testing/component-context";
import type { TemplateContext } from "../../../workspace";
import { componentSource } from "./component-source";
import { fixtureProject } from "./fixture-project";

export interface InlineContext {
	/** The component file, as linted. */
	code: string;
	context: TemplateContext;
}

/** The template context of the component of the fixture project, written with `template` inline. */
export function inlineContext(template: string): InlineContext {
	const code = componentSource(`template: \`${template}\``);

	return componentContext(code, `${fixtureProject}/component.ts`);
}
