import type { ESTree } from "@oxlint/plugins";
import { createRequire } from "node:module";

export interface ParsedFile {
	ast: ESTree.Program;
	services: object;
}

export interface TypeScriptParser {
	parseForESLint: (code: string, options: Readonly<Record<string, unknown>>) => ParsedFile;
}

let parser: TypeScriptParser | undefined;

/**
 * typescript-eslint's parser, an optional peer dependency, loaded on first
 * use: it loads TypeScript, which the plugin must not do on import, since
 * Oxlint loads the plugin too. Resolving it from the plugin gives the
 * instance the project installed, whose program the component files share.
 */
export function typescriptParser(): TypeScriptParser {
	parser ??= loadParser();

	return parser;
}

function loadParser(): TypeScriptParser {
	try {
		return createRequire(import.meta.url)("@typescript-eslint/parser") as TypeScriptParser;
	} catch (error) {
		throw new Error(
			"angular/no-template-method-calls needs @typescript-eslint/parser to lint template files: install typescript-eslint.",
			{ cause: error }
		);
	}
}
