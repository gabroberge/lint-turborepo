import { componentContext } from "../../../testing/component-context";
import type { TemplateContext } from "../../../workspace";
import { componentSource } from "./component-source";
import { conditionFixtureDir } from "./fixture-dir";

export interface InlineContext {
	/** The component file, as linted. */
	code: string;
	context: TemplateContext;
}

/** The template context of the component of the fixture project, written with `template` inline. */
export function inlineContext(template: string, directory: string = conditionFixtureDir): InlineContext {
	const code = componentSource(`template: \`${template}\``);

	return componentContext(code, `${directory}/component.ts`);
}
