import { readFileSync } from "node:fs";

import type { Options } from "./lint";
import { lint } from "./lint";
import { projectFile } from "./project-file";

/**
 * The messages the rule reports under ESLint for the file `name` of the
 * fixture project, linted where it is. `text` replaces its content, as an
 * unsaved edit of the file does.
 */
export function projectMessages(name: string, text?: string, options?: Options): string[] {
	const file = projectFile(name);

	return lint(text ?? readFileSync(file, "utf8"), file, options).messages.map((message) => message.message);
}
