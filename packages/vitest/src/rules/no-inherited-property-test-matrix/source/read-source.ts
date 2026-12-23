import type { TypeScript } from "@gabroberge/typescript-ast";
import type { Stats } from "node:fs";
import { readFileSync, statSync } from "node:fs";
import type { SourceFile } from "typescript";

import { linterSource } from "./linter-sources";
import { scriptKind } from "./script-kind";

interface CachedSource {
	mtimeMs: number;
	source: SourceFile;
}

const sourceCache = new Map<string, CachedSource>();

export function readSource(ts: TypeScript, filename: string): SourceFile | null {
	const parsed = linterSource(filename);
	if (parsed !== undefined) {
		return parsed;
	}

	let stat: Pick<Stats, "mtimeMs">;
	try {
		stat = statSync(filename);
	} catch {
		return null;
	}

	const cached = sourceCache.get(filename);
	if (cached?.mtimeMs === stat.mtimeMs) {
		return cached.source;
	}

	let text: string;
	try {
		text = readFileSync(filename, "utf8");
	} catch {
		return null;
	}

	const source = ts.createSourceFile(filename, text, ts.ScriptTarget.Latest, true, scriptKind(ts, filename));
	sourceCache.set(filename, { mtimeMs: stat.mtimeMs, source });
	return source;
}
