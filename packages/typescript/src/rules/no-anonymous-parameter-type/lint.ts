import type { Context, ESTree } from "@oxlint/plugins";

import { reportTypeLiterals } from "../../type-literal";
import { parameterAnnotation } from "./parameter-annotation";

/** Reports each object type literal written in a parameter type, outermost only. */
export function lint(context: Context, parameters: readonly ESTree.ParamPattern[]): void {
	for (const parameter of parameters) {
		const annotation = parameterAnnotation(parameter);
		if (annotation === null || annotation === undefined) {
			continue;
		}

		reportTypeLiterals(context, annotation.typeAnnotation, "anonymousParameterType");
	}
}
