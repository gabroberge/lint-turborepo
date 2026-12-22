import type { Signature, Symbol, Type, TypeChecker } from "typescript";

import type { TypeScript } from "../typescript";

/**
 * The type of the parameter that receives the argument at `index` of a call
 * resolved to the signature: the element type for an argument that falls on
 * a rest parameter. `null` when no parameter receives it.
 */
export function parameterTypeAt(
	ts: TypeScript,
	checker: TypeChecker,
	signature: Signature,
	index: number
): Type | null {
	const parameters = signature.getParameters();
	const parameter = parameters[index];
	if (parameter !== undefined && !isRest(ts, parameter)) {
		return checker.getTypeOfSymbol(parameter);
	}

	const last = parameters.at(-1);
	if (last === undefined || !isRest(ts, last)) {
		return null;
	}

	return checker.getTypeOfSymbol(last).getNumberIndexType() ?? null;
}

function isRest(ts: TypeScript, parameter: Symbol): boolean {
	const declaration = parameter.valueDeclaration;

	return declaration !== undefined && ts.isParameter(declaration) && declaration.dotDotDotToken !== undefined;
}
