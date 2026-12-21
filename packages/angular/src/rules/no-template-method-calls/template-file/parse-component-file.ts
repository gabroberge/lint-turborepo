import type { Context, ESTree } from "@oxlint/plugins";
import { readFileSync } from "node:fs";

import type { TypeServices } from "../types/type-services";
import { typeServices } from "../types/type-services";
import { typedParserOptions } from "./typed-parser-options";
import { typescriptParser } from "./typescript-parser";

export interface ParsedComponentFile {
	program: ESTree.Program;
	services: TypeServices;
}

/** The component file `file`, as saved on disk, parsed with type information for the template file being linted. */
export function parseComponentFile(context: Context, file: string): ParsedComponentFile {
	const { ast, services } = typescriptParser().parseForESLint(
		readFileSync(file, "utf8"),
		typedParserOptions(context, file)
	);

	return { program: ast, services: typeServices(services) };
}
