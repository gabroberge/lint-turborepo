import type { Linter as LinterTypes } from "eslint";
import { Linter } from "eslint";
import { readFileSync } from "node:fs";

// Files written by a test usually live in a temporary directory: matching `files` patterns from the file system root
// keeps them inside the config's reach.
const linter = new Linter({ configType: "flat", cwd: "/" });

/** The messages ESLint reports for `file`, an absolute path read from disk, so rules can read its directory too. */
export function lintFile(file: string, config: LinterTypes.Config[]): LinterTypes.LintMessage[] {
	return linter.verify(readFileSync(file, "utf8"), config, { filename: file });
}
