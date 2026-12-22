import { constantString, unwrapExpression } from "@gabroberge/typescript-ast";
import type { Expression } from "typescript";

import type { TokenIdentity } from "../model/token-identity";
import { nameToken } from "./name-token";
import type { ProgramReader } from "./program-reader";

/**
 * The identity of the token an expression of a TypeScript program is
 * written as, the counterpart of `tokenIdentityOf`: a constant string, or a
 * name with the identity of what it is bound to in any file. Anything else
 * is unknown: a member of an object or an enum, a call.
 */
export function expressionToken(reader: ProgramReader, expression: Expression): TokenIdentity {
	const { checker, ts } = reader;
	const node = unwrapExpression(ts, expression);
	if (ts.isIdentifier(node) || ts.isPropertyAccessExpression(node)) {
		return nameToken(reader, node);
	}

	const value = constantString(ts, checker, node);
	if (value === null) {
		return { kind: "unknown" };
	}

	return { kind: "string", value };
}
