import type { SignatureDeclaration, Type, TypeChecker } from "typescript";

/**
 * The type of what a function gives once its result is awaited: its return
 * type, declared or inferred, with aliases resolved and promises unwrapped
 * as `await` unwraps them. A type that is not thenable is given as it is.
 * `null` when the function has no signature, or when awaiting its result
 * has no type, as for a thenable that resolves to itself.
 */
export function awaitedReturnType(checker: TypeChecker, declaration: SignatureDeclaration): Type | null {
	const signature = checker.getSignatureFromDeclaration(declaration);
	if (signature === undefined) {
		return null;
	}

	return checker.getAwaitedType(checker.getReturnTypeOfSignature(signature)) ?? null;
}
