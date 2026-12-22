import { dirname, join } from "node:path";

import { angularCompiler } from "../compiler/angular-compiler";

interface TsconfigJson {
	references?: { path: string }[];
}

/** The tsconfig files of the projects `tsconfig` references itself, in the order it lists them. */
export function referencedConfigs(tsconfig: string): string[] {
	const { ts } = angularCompiler();
	const json = ts.readConfigFile(tsconfig, (path) => ts.sys.readFile(path)).config as TsconfigJson | undefined;
	const references = json?.references ?? [];

	return references.map((reference) =>
		ts.resolveProjectReferencePath({ path: join(dirname(tsconfig), reference.path) })
	);
}
