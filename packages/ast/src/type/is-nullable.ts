import type { Type } from "typescript";

import type { TypeScript } from "../typescript";
import { unionConstituents } from "./union-constituents";

/**
 * Whether a value of `type` may be `null` or `undefined`: a constituent of
 * the type is `null`, `undefined` or `void`. `any`, `unknown` and a type
 * parameter are not, whatever they may hold.
 */
export function isNullable(typescript: TypeScript, type: Type): boolean {
	const { Null, Undefined, Void } = typescript.TypeFlags;

	return unionConstituents(type).some((constituent) => (constituent.flags & (Null | Undefined | Void)) !== 0);
}
