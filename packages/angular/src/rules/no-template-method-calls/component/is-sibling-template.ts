import { dirname } from "node:path";

import type { ComponentTemplate } from "./component-template";

/**
 * Whether `template` is a template file in the directory of `componentFile`,
 * where the template file's own lint finds its component and reports in it.
 */
export function isSiblingTemplate(template: ComponentTemplate, componentFile: string): boolean {
	return template.kind === "external" && dirname(template.file) === dirname(componentFile);
}
