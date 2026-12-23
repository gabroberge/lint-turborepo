import { unwrapExpression } from "@gabroberge/typescript-ast";
import type { CallExpression } from "typescript";

import type { DynamicModuleEntry, ForwardReferenceEntry, UnknownEntry } from "../model/module-entry";
import { expressionToken } from "./expression-token";
import { forwardedReference } from "./forwarded-reference";
import type { ProgramReader } from "./program-reader";

/**
 * A call written as an entry in a TypeScript program, the counterpart of
 * `callEntry`: `forwardRef(() => X)` where `X` has a known identity, or a
 * method called on a class, such as `ConfigModule.forRoot()`. Any other call
 * is unknown.
 */
export function callElement(
	reader: ProgramReader,
	call: CallExpression
): DynamicModuleEntry | ForwardReferenceEntry | UnknownEntry {
	const { ts } = reader;
	const forwarded = forwardedReference(reader, call);
	if (forwarded !== null) {
		const token = expressionToken(reader, forwarded);
		if (token.kind === "unknown") {
			return { kind: "unknown" };
		}

		return { kind: "forward-reference", token };
	}

	const callee = unwrapExpression(ts, call.expression);
	if (!ts.isPropertyAccessExpression(callee) || !ts.isIdentifier(callee.name)) {
		return { kind: "unknown" };
	}

	const token = expressionToken(reader, callee.expression);
	if (token.kind !== "declaration" && token.kind !== "import") {
		return { kind: "unknown" };
	}

	return { kind: "dynamic-module", method: callee.name.text, token };
}
