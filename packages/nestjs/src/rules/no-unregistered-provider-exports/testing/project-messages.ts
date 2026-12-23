import { readFileSync } from "node:fs";

import { lint } from "./lint";
import { projectFile } from "./project-file";

/**
 * The messages the rule reports under ESLint for a file of the fixture
 * project, linted where it is. `edit` changes the text that is linted, as an
 * unsaved edit of the file does.
 */
export function projectMessages(path: string, edit: (text: string) => string = (text) => text): string[] {
	const file = projectFile(path);

	return lint(edit(readFileSync(file, "utf8")), file).messages.map((message) => message.message);
}
