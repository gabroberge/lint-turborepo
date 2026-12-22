import type { TypeScript } from "@gabroberge/typescript-ast";
import { awaitedReturnType, isVoidOrUndefined } from "@gabroberge/typescript-ast";
import type { SignatureDeclaration, TypeChecker } from "typescript";

/**
 * Whether a handler gives Nest nothing to send: its return type, declared or
 * inferred, is `void` or `undefined` once aliases are resolved and promises
 * awaited. `false` for a type that can hold a value, `null` included, for
 * `any`, `unknown` and a type the checker cannot resolve, for `never`, and
 * for a stream, whose emitted value decides.
 */
export function returnsNoContent(ts: TypeScript, checker: TypeChecker, declaration: SignatureDeclaration): boolean {
	const awaited = awaitedReturnType(checker, declaration);

	return awaited !== null && isVoidOrUndefined(ts, awaited);
}
