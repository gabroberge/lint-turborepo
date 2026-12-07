import type { Context, ESTree } from "@oxlint/plugins";

import { reportTypeLiterals } from "../../type-literal";

/** Reports each object type literal written in a return type, outermost only. */
export function lint(context: Context, returnType: ESTree.TSTypeAnnotation | null | undefined): void {
	if (returnType === null || returnType === undefined) {
		return;
	}

	reportTypeLiterals(context, returnType.typeAnnotation, "anonymousReturnType");
}
