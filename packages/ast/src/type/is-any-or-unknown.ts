import type { Type } from "typescript";

import type { TypeScript } from "../typescript";

/**
 * Whether any value can be given to the type: it is `any` or `unknown`, or
 * is the type TypeScript gives what it could not resolve, which a compile
 * error already reports.
 */
export function isAnyOrUnknown(ts: TypeScript, type: Type): boolean {
	return (type.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)) !== 0;
}
