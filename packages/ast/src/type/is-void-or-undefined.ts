import type { Type } from "typescript";

import type { TypeScript } from "../typescript";
import { hasFlags } from "./has-flags";
import { unionConstituents } from "./union-constituents";

/**
 * Whether a value of `type` can only be `undefined`: the type is `void`,
 * `undefined`, or a union of the two. `never`, `any`, `unknown` and a type
 * parameter are not.
 */
export function isVoidOrUndefined(ts: TypeScript, type: Type): boolean {
	const { Undefined, Void } = ts.TypeFlags;

	return unionConstituents(type).every((constituent) => hasFlags(constituent, Undefined | Void));
}
