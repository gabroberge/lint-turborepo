import type { AST } from "@angular/compiler";

/** An expression of a template, with the way the template uses its value. */
export interface AsyncUse {
	expression: AST;
	position: AsyncUsePosition;
}

/**
 * Where a template uses a value itself rather than a value it unwraps:
 * - `binding` sets a property, attribute, class or style of an element;
 * - `condition` decides a branch;
 * - `interpolation` writes the value as text;
 * - `operand` is read by an arithmetic or comparison operator.
 */
export type AsyncUsePosition = "binding" | "condition" | "interpolation" | "operand";
