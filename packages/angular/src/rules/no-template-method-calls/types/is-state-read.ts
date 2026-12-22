import { unionConstituents } from "@gabroberge/typescript-ast";
import type ts from "typescript";

import { isFieldTree } from "./is-field-tree";
import { isSignal } from "./is-signal";

/**
 * Whether calling a value of this type reads reactive state instead of
 * running component logic: whatever the value is, it is an Angular signal
 * or a Signal Forms field.
 */
export function isStateRead(type: ts.Type, checker: ts.TypeChecker): boolean {
	return unionConstituents(type).every((constituent) => isSignal(constituent, checker) || isFieldTree(constituent));
}
