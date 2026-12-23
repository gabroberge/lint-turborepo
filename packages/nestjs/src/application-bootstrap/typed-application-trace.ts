import type { CallExpression } from "typescript";

import type { ProgramReader } from "../module-metadata";
import type { ValueTrace } from "./model/value-trace";
import { tracedValue } from "./typescript/traced-value";

/**
 * What the code of a program does with the application `creation` gives,
 * each reach being relative to that call: the counterpart of
 * `applicationTrace` for an application created in any file of the project,
 * not only in the linted one. Every call of the trace, those of the
 * functions the application is handed to included, is a node of the program.
 */
export function typedApplicationTrace(reader: ProgramReader, creation: CallExpression): ValueTrace<CallExpression> {
	return tracedValue(reader, creation, [creation]);
}
