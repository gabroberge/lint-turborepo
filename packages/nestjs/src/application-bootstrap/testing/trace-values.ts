import { lines, visitCode } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";

import type { TraceEnvironment } from "../estree/traced-value";
import { tracedValue } from "../estree/traced-value";
import type { ValueTrace } from "../model/value-trace";
import { callsNamed } from "./calls-named";

/**
 * What `read` gives for the trace of the value of each `value()` call of
 * `code`, each reach being relative to that call. `read` runs while the file
 * is visited, so it may follow the handoffs of the trace. An imported
 * function is read by `imported`, and cannot be read without it.
 */
export function traceValues<T>(
	code: readonly string[],
	read: (trace: ValueTrace<ESTree.CallExpression>) => T,
	imported: TraceEnvironment["imported"] = () => null
): T[] {
	return visitCode<T>(lines(...code), "main.ts", (context, collect) => ({
		"Program:exit"(node) {
			const environment: TraceEnvironment = { file: "main.ts", imported, sourceCode: context.sourceCode };

			for (const creation of callsNamed(node, "value")) {
				collect(read(tracedValue(environment, creation, [creation])));
			}
		}
	}));
}
