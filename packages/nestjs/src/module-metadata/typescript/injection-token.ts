import type { Expression } from "typescript";

import type { TokenIdentity } from "../model/token-identity";
import { expressionToken } from "./expression-token";
import { forwardedReference } from "./forwarded-reference";
import type { ProgramReader } from "./program-reader";

/**
 * The identity of the token an injection point names in a TypeScript
 * program: the argument of `@Inject()` or an element of `inject`, written as
 * the token or as `forwardRef(() => token)`.
 */
export function injectionToken(reader: ProgramReader, expression: Expression): TokenIdentity {
	return expressionToken(reader, forwardedReference(reader, expression) ?? expression);
}
