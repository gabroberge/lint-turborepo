import type { TypeScript } from "@gabroberge/typescript-ast";
import type { Program, TypeChecker } from "typescript";

/** What reading a TypeScript program takes: the program, its type checker, and the TypeScript that made them. */
export interface ProgramReader {
	checker: TypeChecker;
	program: Program;
	ts: TypeScript;
}
