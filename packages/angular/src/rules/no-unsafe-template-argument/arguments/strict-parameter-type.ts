import { isAnyOrUnknown, parameterTypeAt } from "@gabroberge/typescript-ast";
import type ts from "typescript";

import type { CallSignatures, TemplateContext } from "../../../workspace";
import { typescript } from "../../../workspace";

/**
 * The type of the parameter that receives the argument at `index`, when
 * every signature the callee declares for that argument types it, so that
 * giving it `any` skips a check whichever overload the call resolves to.
 * `null` when a signature accepts anything there, or none receives it.
 */
export function strictParameterType(
	context: TemplateContext,
	signatures: CallSignatures,
	index: number
): ts.Type | null {
	const resolved = parameterTypeAt(typescript(), context.checker, signatures.resolved, index);
	if (resolved === null || isLoose(resolved)) {
		return null;
	}

	const acceptsAnything = signatures.declared.some((signature) => {
		const type = parameterTypeAt(typescript(), context.checker, signature, index);

		return type !== null && isLoose(type);
	});
	if (acceptsAnything) {
		return null;
	}

	return resolved;
}

/** Whether the parameter type takes any argument, or is a type parameter that the call resolved to something unknown. */
function isLoose(type: ts.Type): boolean {
	return isAnyOrUnknown(typescript(), type) || (type.flags & typescript().TypeFlags.TypeParameter) !== 0;
}
