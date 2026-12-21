import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { lintComponentFile } from "./lint-component-file";
import { lintTemplateFile } from "./lint-template-file";

/**
 * Lint a component file, or a template file. A file a processor extracted
 * from another, such as an inline template, is skipped: its component file
 * is linted in full.
 */
export function lint(context: Context): VisitorWithHooks {
	if (context.filename !== context.physicalFilename) {
		return {};
	}

	if (context.physicalFilename.endsWith(".html")) {
		return lintTemplateFile(context);
	}

	return lintComponentFile(context);
}
