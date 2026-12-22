import type { TemplateContext } from "../../../workspace";
import { sharedWorkspace } from "../../../workspace";
import { fixtureDir } from "./fixture-dir";
import { inlineComponent } from "./inline-component";

export interface InlineContexts {
	/** The component file: the offsets of the contexts' nodes are offsets in it. */
	code: string;
	contexts: TemplateContext[];
}

/** The template contexts of the fixture project's component file, written with `template` inline. */
export function inlineContexts(template: string): InlineContexts {
	const code = inlineComponent(template);

	return { code, contexts: sharedWorkspace().templateContexts(`${fixtureDir}/component.ts`, code) };
}
