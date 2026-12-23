import { declarationReferences } from "@gabroberge/typescript-ast";
import type { Identifier } from "typescript";

import type { ProgramReader } from "../../../module-metadata";
import { isProjectFile } from "../../../module-metadata";
import { importsTesting } from "./imports-testing";

/**
 * The identifiers that refer to the class `name` declares from the code of
 * the application: the files of the project, without those that import
 * `@nestjs/testing`, and outside the class itself.
 */
export function applicationReferences(reader: ProgramReader, name: Identifier): Identifier[] {
	const { checker, program, ts } = reader;
	const sourceFiles = program
		.getSourceFiles()
		.filter((sourceFile) => isProjectFile(reader, sourceFile) && !importsTesting(ts, sourceFile));

	return declarationReferences(ts, checker, sourceFiles, name);
}
