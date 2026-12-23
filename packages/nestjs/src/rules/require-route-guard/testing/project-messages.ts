import { readFileSync } from "node:fs";

import { lint } from "./lint";
import type { FixtureProject } from "./project-file";
import { projectFile } from "./project-file";

/**
 * The messages ESLint reports for the file at `path` of the fixture
 * `project`, linted where it is, in source order. `text` replaces its
 * content, as an unsaved edit of the file does. The edit, its modules and
 * its applications, stays in the project until the file is linted again:
 * another edit replaces it, and linting the file without `text` takes it
 * out, which a group of edits does once it ends. That only happens when the
 * rule reads the project for the saved content: edit a file whose saved
 * controller has a handler without a guard.
 */
export function projectMessages(project: FixtureProject, path: string, text?: string): string[] {
	const file = projectFile(project, path);

	return lint(text ?? readFileSync(file, "utf8"), undefined, file).messages.map((message) => message.message);
}
