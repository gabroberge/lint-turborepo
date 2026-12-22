import type { Binary } from "@angular/compiler";
import type { Type } from "typescript";

import type { TemplateContext } from "../../../workspace";
import { typescript } from "../../../workspace";
import type { UnnecessaryFinding } from "../findings/unnecessary-finding";
import { sameRead } from "../template/same-read";
import { constantEquality } from "../types/constant-equality";
import { mayBeNaN } from "../types/may-be-nan";

/**
 * The equality comparisons whose result the types of their operands decide
 * where the template writes them, or that compare a read with itself.
 * Comparisons of types that do not overlap are left to TypeScript, which
 * rejects them.
 */
export function constantComparisons(context: TemplateContext, comparisons: readonly Binary[]): UnnecessaryFinding[] {
	return comparisons.flatMap((comparison) => {
		const left = context.typeAtUse(comparison.left);
		const right = context.typeAtUse(comparison.right);
		if (left === null || right === null) {
			return [];
		}

		const equal = alwaysEqual(context, comparison, left, right);
		if (equal === null) {
			return [];
		}

		const negated = comparison.operation === "!=" || comparison.operation === "!==";

		return [
			{
				data: {
					left: context.checker.typeToString(left),
					result: String(equal !== negated),
					right: context.checker.typeToString(right)
				},
				kind: "constantComparison",
				span: { end: comparison.sourceSpan.end, start: comparison.sourceSpan.start }
			}
		];
	});
}

/** Whether the operands are always equal, never, or `null` when that depends on their values. */
function alwaysEqual(context: TemplateContext, comparison: Binary, left: Type, right: Type): boolean | null {
	const ts = typescript();
	const loose = comparison.operation === "==" || comparison.operation === "!=";
	const equal = constantEquality(ts, context.checker, loose, left, right);

	if (equal !== null) {
		return equal;
	}

	if (sameRead(comparison.left, comparison.right) && !mayBeNaN(ts, left)) {
		return true;
	}

	return null;
}
