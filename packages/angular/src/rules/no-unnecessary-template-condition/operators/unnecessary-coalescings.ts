import type { Binary } from "@angular/compiler";

import type { TemplateContext } from "../../../workspace";
import { typescript } from "../../../workspace";
import type { UnnecessaryFinding, UnnecessaryKind } from "../findings/unnecessary-finding";
import type { Nullishness } from "../types/nullishness";
import { nullishness } from "../types/nullishness";

/**
 * The `??` operations whose left operand is never `null` or `undefined`
 * where the template writes it, so that the right one is never used, or
 * always is.
 */
export function unnecessaryCoalescings(context: TemplateContext, coalescings: readonly Binary[]): UnnecessaryFinding[] {
	return coalescings.flatMap((coalescing) => {
		const type = context.typeAtUse(coalescing.left);
		if (type === null) {
			return [];
		}

		const kind = kindOf(nullishness(typescript(), type));
		if (kind === null) {
			return [];
		}

		return [
			{
				data: { type: context.checker.typeToString(type) },
				kind,
				span: { end: coalescing.sourceSpan.end, start: coalescing.sourceSpan.start }
			}
		];
	});
}

function kindOf(nullish: Nullishness | null): UnnecessaryKind | null {
	if (nullish === "never") {
		return "unnecessaryNullishCoalescing";
	}

	if (nullish === "always") {
		return "alwaysNullish";
	}

	return null;
}
