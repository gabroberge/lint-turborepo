import type { TemplateContext } from "../workspace";
import { sharedWorkspace } from "../workspace";

/** The template contexts of the file `name` of the fixture project in `directory`, linted with the content `code`. */
export function fixtureContexts(directory: string, name: string, code: string): TemplateContext[] {
	return sharedWorkspace().templateContexts(`${directory}/${name}`, code);
}
