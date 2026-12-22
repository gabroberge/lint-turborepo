import { dirname } from "node:path";

import { angularCompiler } from "../compiler/angular-compiler";

/** The files that configure the project of `tsconfig`: the tsconfig file, then every file it extends, directly or not. */
export function configFiles(tsconfig: string): string[] {
	const { ts } = angularCompiler();
	const source = ts.readJsonConfigFile(tsconfig, (path) => ts.sys.readFile(path));

	// Parsing the content is what makes TypeScript follow `extends`.
	ts.parseJsonSourceFileConfigFileContent(source, ts.sys, dirname(tsconfig));

	return [tsconfig, ...(source.extendedSourceFiles ?? [])];
}
