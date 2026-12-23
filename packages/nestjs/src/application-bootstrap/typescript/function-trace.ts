import type { CallExpression, Node } from "typescript";

import type { ProgramReader } from "../../module-metadata";
import type { ValueTrace } from "../model/value-trace";
import { parameterReferences } from "./parameter-references";
import { projectFunction } from "./project-function";
import { tracedValue } from "./traced-value";

/**
 * What the function `name` refers to does with its parameter at `index`,
 * each reach being relative to the function. `null` when no file of the
 * project holds one function with a body for that name, or when the
 * parameter is not a plain name.
 */
export function functionTrace(reader: ProgramReader, name: Node, index: number): ValueTrace<CallExpression> | null {
	const fn = projectFunction(reader, name);
	if (fn === null) {
		return null;
	}

	const references = parameterReferences(reader, fn, index);
	if (references === null) {
		return null;
	}

	return tracedValue(reader, fn, references);
}
