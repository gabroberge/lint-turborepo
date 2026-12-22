import type { TypedSource } from "@gabroberge/oxlint-testing";
import ts from "typescript";

import type { ProgramReader } from "../module-metadata";

/** A reader of the program of a typed source. */
export function readerOf(source: TypedSource): ProgramReader {
	return { checker: source.checker, program: source.program, ts };
}
