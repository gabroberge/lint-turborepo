import type { TemplateContext } from "../../../workspace";
import type { DeprecatedUse } from "../uses/deprecated-use";
import { componentSource } from "./component-source";
import { templateContexts } from "./template-contexts";

/** A deprecated use as a test reads it: the API, the reason, and the text of the linted file it is located by. */
export type UseText = [api: string, reason: string | null, text: string];

/**
 * What `find` finds in the component file of the fixture project, written
 * with `template` inline: each use with the text of the file in its span.
 */
export function inlineUses(template: string, find: (context: TemplateContext) => readonly DeprecatedUse[]): UseText[] {
	const code = componentSource(`template: \`${template}\``);

	return templateContexts("component.ts", code).flatMap((context) =>
		find(context).map((use): UseText => [use.api, use.reason, code.slice(use.span.start, use.span.end)])
	);
}
