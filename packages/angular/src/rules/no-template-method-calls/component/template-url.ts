import type { ComponentTemplate } from "./component-template";

/** The URL Angular parses a template under: its file, or the component file for an inline template. */
export function templateUrl(template: ComponentTemplate, filename: string): string {
	if (template.kind === "external") {
		return template.file;
	}

	return filename;
}
