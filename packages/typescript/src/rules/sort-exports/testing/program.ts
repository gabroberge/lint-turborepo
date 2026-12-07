import type { ESTree } from "@oxlint/plugins";
import tseslint from "typescript-eslint";

interface ProgramParser {
	parseForESLint: (text: string, options: Record<string, unknown>) => ProgramParseResult;
}

interface ProgramParseResult {
	ast: ESTree.Program;
}

const parser = tseslint.parser as ProgramParser;

export function program(code: string): ESTree.Program {
	return parser.parseForESLint(code, {
		comment: true,
		ecmaVersion: "latest",
		filePath: "index.ts",
		loc: true,
		range: true,
		sourceType: "module",
		tokens: true
	}).ast;
}
