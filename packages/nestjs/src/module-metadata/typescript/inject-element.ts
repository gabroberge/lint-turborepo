import { staticProperties, unwrapExpression } from "@gabroberge/typescript-ast";
import type { Expression } from "typescript";

import type { InjectedToken } from "../model/module-entry";
import { injectionToken } from "./injection-token";
import type { ProgramReader } from "./program-reader";

/**
 * One element of a factory's `inject` in a TypeScript program, the
 * counterpart of `injectedToken`: a token, `forwardRef(() => token)`, or
 * `{ token, optional }`. An object with a spread, a computed key or no
 * `token` is one position with an unknown token.
 */
export function injectElement(reader: ProgramReader, element: Expression): InjectedToken {
	const { ts } = reader;
	const node = unwrapExpression(ts, element);
	if (!ts.isObjectLiteralExpression(node)) {
		return { token: injectionToken(reader, node) };
	}

	const properties = staticProperties(ts, node);
	const token = properties.find((property) => property.key === "token");
	if (token === undefined || properties.length !== node.properties.length) {
		return { token: { kind: "unknown" } };
	}

	return { token: injectionToken(reader, token.value) };
}
