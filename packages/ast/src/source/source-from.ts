import type { SourceFile } from "typescript";

import type { TypeScript } from "../typescript";

/** A TypeScript snippet parsed as the source file `fixture.ts`, each node linked to its parent. */
export function sourceFrom(ts: TypeScript, code: string): SourceFile {
	return ts.createSourceFile("fixture.ts", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
}
