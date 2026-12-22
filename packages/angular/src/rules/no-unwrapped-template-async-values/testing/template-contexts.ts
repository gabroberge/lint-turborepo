import type { TemplateContext } from "../../../workspace";
import { sharedWorkspace } from "../../../workspace";
import { asyncValuesFixtureDir } from "./fixture-dir";

/** The template contexts of the fixture project's file `name`, linted with the content `code`. */
export function templateContexts(name: string, code: string): TemplateContext[] {
	return sharedWorkspace().templateContexts(`${asyncValuesFixtureDir}/${name}`, code);
}
