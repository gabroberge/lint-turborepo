import type { TypeScript } from "@gabroberge/typescript-ast";
import type { SourceFile } from "typescript";

import { boundClass } from "./bound-class";
import type { Located } from "./located";

export function declaredClass(ts: TypeScript, source: SourceFile, name: string): Located | null {
	for (const statement of source.statements) {
		const bound = boundClass(ts, statement, name, source);
		if (bound === "unresolved") {
			return null;
		}

		if (bound !== null) {
			return bound;
		}
	}

	return null;
}
