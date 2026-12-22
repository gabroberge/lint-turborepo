import { componentContext } from "../../../testing/component-context";
import type { TemplateContext } from "../../../workspace";
import { componentSource } from "./component-source";
import { fixtureProject } from "./fixture-project";

/** The template context of the component of the fixture project, with `imports` and `template` inline. */
export function inlineContext(imports: string, template: string): TemplateContext {
	const code = componentSource(`imports: [${imports}],\n\ttemplate: \`${template}\``);

	return componentContext(code, `${fixtureProject}/component.ts`).context;
}
