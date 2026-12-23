import type { LintResult } from "@gabroberge/oxlint-testing";
import { readFileSync } from "node:fs";

import { lint } from "./lint";
import { projectFile } from "./project-file";

const SETUP_MODULE = "./setup/app.setup.js";

/**
 * What ESLint reports for the file `name` of the fixture project, linted
 * where it is. With `setupModule`, the file is linted as an unsaved edit
 * that imports its setup function from that module instead of
 * `./setup/app.setup.js`. Throws when the file does not import that module,
 * so that a case cannot pass on the saved content.
 */
export function projectLint(name: string, setupModule?: string): LintResult {
	const file = projectFile(name);
	const saved = readFileSync(file, "utf8");
	if (setupModule === undefined) {
		return lint(saved, file);
	}

	if (!saved.includes(SETUP_MODULE)) {
		throw new Error(`projectLint: ${name} does not import ${SETUP_MODULE}`);
	}

	return lint(saved.replace(SETUP_MODULE, setupModule), file);
}
