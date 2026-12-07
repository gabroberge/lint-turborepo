import type { Context, ESTree } from "@oxlint/plugins";

import { reportTypeLiterals } from "../../type-literal";

/** Reports each object type literal written in a variable or class field type, outermost only. */
export function lint(context: Context, annotation: ESTree.TSTypeAnnotation | null | undefined): void {
	if (annotation === null || annotation === undefined) {
		return;
	}

	reportTypeLiterals(context, annotation.typeAnnotation, "anonymousDeclarationType");
}
