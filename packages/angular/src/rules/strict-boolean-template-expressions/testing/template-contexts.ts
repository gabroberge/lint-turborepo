import type { TemplateContext } from "../../../workspace";
import { sharedWorkspace } from "../../../workspace";
import { fixtureDir } from "./fixture-dir";

/** The template contexts of the fixture project's file `name`, linted with the content `code`. */
export function templateContexts(name: string, code: string): TemplateContext[] {
	return sharedWorkspace().templateContexts(`${fixtureDir}/${name}`, code);
}
