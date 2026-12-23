import type { TypeScript } from "@gabroberge/typescript-ast";
import type { ScriptKind } from "typescript";

export function scriptKind(ts: TypeScript, filename: string): ScriptKind {
	if (filename.endsWith(".tsx")) {
		return ts.ScriptKind.TSX;
	}

	if (filename.endsWith(".mts")) {
		return ts.ScriptKind.TS;
	}

	return ts.ScriptKind.TS;
}
