import { componentContext } from "../../../testing/component-context";
import type { TemplateContext } from "../../../workspace";
import { componentSource } from "./component-source";
import { unusedMembersFixtureDir } from "./fixture-dir";

/** The template context of `Panel`, written with `template` inline and `members` as the body of its class. */
export function inlineContext(template: string, ...members: string[]): TemplateContext {
	const code = componentSource(`template: \`${template}\``, ...members);

	return componentContext(code, `${unusedMembersFixtureDir}/component.ts`).context;
}
