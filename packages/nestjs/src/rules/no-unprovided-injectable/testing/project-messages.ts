import { readFileSync } from "node:fs";

import { lint } from "./lint";
import type { FixtureProject } from "./project-file";
import { projectFile } from "./project-file";

/**
 * The messages the rule reports under ESLint for the file at `path` of the
 * fixture `project`, linted where it is. `edit` gives the text linted in
 * place of the saved one, as an unsaved edit of the file does.
 */
export function projectMessages(project: FixtureProject, path: string, edit?: (saved: string) => string): string[] {
	const file = projectFile(project, path);
	const saved = readFileSync(file, "utf8");

	return lint(edit?.(saved) ?? saved, file).messages.map((message) => message.message);
}
