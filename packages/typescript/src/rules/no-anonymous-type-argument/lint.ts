import type { Context, ESTree } from "@oxlint/plugins";

import { reportTypeLiterals } from "../../type-literal";

/** Reports each object type literal written in the type arguments of a call, outermost only. */
export function lint(context: Context, typeArguments: ESTree.TSTypeParameterInstantiation | null | undefined): void {
	if (typeArguments === null || typeArguments === undefined) {
		return;
	}

	for (const type of typeArguments.params) {
		reportTypeLiterals(context, type, "anonymousTypeArgument");
	}
}
