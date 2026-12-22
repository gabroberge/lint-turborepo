import { typescriptWorkspace } from "@gabroberge/typescript-workspace";
import { readFileSync } from "node:fs";
import ts from "typescript";

import type { ProgramReader } from "../../module-metadata";
import { fixtureFile } from "./fixture-file";

/**
 * A reader of the program of the `module-index` fixture project, as a new
 * workspace gives it for the file at `path`. `text` replaces the content of
 * that file, as an unsaved edit does.
 */
export function fixtureReader(path = "apps/api/src/app.module.ts", text?: string): ProgramReader {
	const file = fixtureFile(path);
	const program = typescriptWorkspace(() => ts, 0).program(file, text ?? readFileSync(file, "utf8"));
	if (program === null) {
		throw new Error(`fixtureReader: no project holds ${file}`);
	}

	return { checker: program.getTypeChecker(), program, ts };
}
