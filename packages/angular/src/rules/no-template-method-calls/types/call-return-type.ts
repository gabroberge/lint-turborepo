import type ts from "typescript";

/** What calling a value of this type returns, from its first call signature, or `null` when it is not callable. */
export function callReturnType(type: ts.Type): ts.Type | null {
	const [signature] = type.getCallSignatures();
	if (signature === undefined) {
		return null;
	}

	return signature.getReturnType();
}
