import type ts from "typescript";

import { isFieldTree } from "./is-field-tree";
import { isSignal } from "./is-signal";

/**
 * Whether calling a value of this type reads reactive state instead of
 * running component logic: the value is an Angular signal, or a Signal Forms
 * field whose call returns its `FieldState`.
 */
export function isStateRead(type: ts.Type, checker: ts.TypeChecker): boolean {
	return isSignal(type, checker) || isFieldTree(type);
}
