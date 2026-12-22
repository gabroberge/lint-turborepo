import { readFileSync } from "node:fs";

import { lint } from "./lint";
import type { FixtureProject } from "./project-file";
import { projectFile } from "./project-file";

/**
 * The messages the rule reports under ESLint for the file `name` of a
 * fixture project, linted where it is. `text` replaces its content, as an
 * unsaved edit of the file does.
 */
export function projectMessages(project: FixtureProject, name: string, text?: string): string[] {
	const file = projectFile(project, name);

	return lint(text ?? readFileSync(file, "utf8"), file).messages.map((message) => message.message);
}
