import { hasStrictNullChecks } from "@gabroberge/typescript-ast";

import type { TemplateContext } from "../../../workspace";
import { constantComparisons } from "../comparisons/constant-comparisons";
import { constantConditions } from "../conditions/constant-conditions";
import { unnecessaryCoalescings } from "../operators/unnecessary-coalescings";
import { unnecessaryOptionalChains } from "../operators/unnecessary-optional-chains";
import { templateOperators } from "../template/template-operators";
import type { UnnecessaryFinding } from "./unnecessary-finding";

/**
 * The conditions, `?.`, `??` and comparisons of a template context whose
 * outcome the types decide. None when the project does not enable
 * `strictNullChecks`, since its types then say nothing of `null` and
 * `undefined`.
 */
export function unnecessaryFindings(context: TemplateContext): UnnecessaryFinding[] {
	if (!hasStrictNullChecks(context.compilerOptions)) {
		return [];
	}

	const { coalescings, comparisons, optionalChains } = templateOperators(context.nodes);

	return [
		...constantConditions(context),
		...unnecessaryOptionalChains(context, optionalChains),
		...unnecessaryCoalescings(context, coalescings),
		...constantComparisons(context, comparisons)
	];
}
