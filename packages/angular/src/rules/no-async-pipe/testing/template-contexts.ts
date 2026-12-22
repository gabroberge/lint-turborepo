import type { TemplateContext } from "../../../workspace";
import { sharedWorkspace } from "../../../workspace";
import { fixtureDir } from "./fixture-dir";

/** The template contexts of the fixture project's template file `name`, linted with the content `template`. */
export function templateContexts(name: string, template: string): TemplateContext[] {
	return sharedWorkspace().templateContexts(`${fixtureDir}/${name}`, template);
}
