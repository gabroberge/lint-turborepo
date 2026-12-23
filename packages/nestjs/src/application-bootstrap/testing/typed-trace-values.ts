import type { CallExpression } from "typescript";

import type { ValueTrace } from "../model/value-trace";
import { tracedValue } from "../typescript/traced-value";
import { typedCallsNamed } from "./typed-calls-named";
import { typedFile } from "./typed-file";

/**
 * What `read` gives for the trace of the value of each `value()` call of
 * `code`, read from a program, each reach being relative to that call: the
 * counterpart of `traceValues` for the TypeScript reader.
 */
export function typedTraceValues<T>(code: readonly string[], read: (trace: ValueTrace<CallExpression>) => T): T[] {
	const { reader, sourceFile } = typedFile(...code);

	return typedCallsNamed(sourceFile, "value").map((creation) => read(tracedValue(reader, creation, [creation])));
}
