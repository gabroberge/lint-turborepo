import type { LintResult } from "@gabroberge/oxlint-testing";
import { readFileSync } from "node:fs";

import { lint } from "./lint";
import { projectFile } from "./project-file";

/**
 * What ESLint reports for the file `name` of the fixture project, linted
 * where it is. `text` replaces its content, as an unsaved edit of the file
 * does. The edit, its modules and its provider objects, stays in the project
 * until the file is linted again: another edit replaces it, and linting the
 * file without `text` takes it out, which the spec does before it lints the
 * project as saved. That only happens when the rule reads the project for
 * the saved content: edit a file that holds a host in the default scope
 * with constructor parameters.
 */
export function projectLint(name: string, text?: string): LintResult {
	const file = projectFile(name);

	return lint(text ?? readFileSync(file, "utf8"), file);
}
