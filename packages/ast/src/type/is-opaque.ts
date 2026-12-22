import type { Type } from "typescript";

import type { TypeScript } from "../typescript";
import { unionConstituents } from "./union-constituents";

/**
 * Whether `type` tells too little to judge the values it holds: a constituent
 * is `any`, `unknown`, a type parameter or its like, whose instantiation may
 * hold anything, or `never`, which holds no value.
 */
export function isOpaque(typescript: TypeScript, type: Type): boolean {
	const { Any, Instantiable, Never, Unknown } = typescript.TypeFlags;

	return unionConstituents(type).some(
		(constituent) => (constituent.flags & (Any | Instantiable | Never | Unknown)) !== 0
	);
}
