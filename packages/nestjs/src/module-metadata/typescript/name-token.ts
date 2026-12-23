import { constantString } from "@gabroberge/typescript-ast";
import type { Node } from "typescript";

import type { TokenIdentity } from "../model/token-identity";
import type { BoundConstant } from "./bound-value";
import { boundValue } from "./bound-value";
import { declarationToken } from "./declaration-token";
import { importToken } from "./import-token";
import { isUniqueSymbolCall } from "./is-unique-symbol-call";
import type { ProgramReader } from "./program-reader";

/**
 * The identity of the token a name is bound to, in whichever file declares
 * it: a class or a `Symbol(…)` constant of the project by its declaration, a
 * string constant by its value, a class or a value of a package by its
 * import. Unknown for any other binding, a constant holding another name
 * included, since two such names may hold the same value.
 */
export function nameToken(reader: ProgramReader, name: Node): TokenIdentity {
	const bound = boundValue(reader, name);

	switch (bound.kind) {
		case "class": {
			if (bound.declaration.name === undefined) {
				return { kind: "unknown" };
			}

			return declarationToken(bound.declaration.name);
		}

		case "constant": {
			return constantToken(reader, bound);
		}

		case "external": {
			return importToken(reader, name);
		}

		case "unknown": {
			return { kind: "unknown" };
		}
	}
}

function constantToken(reader: ProgramReader, constant: BoundConstant): TokenIdentity {
	if (isUniqueSymbolCall(reader, constant.initializer)) {
		return declarationToken(constant.name);
	}

	const value = constantString(reader.ts, reader.checker, constant.initializer);
	if (value === null) {
		return { kind: "unknown" };
	}

	return { kind: "string", value };
}
