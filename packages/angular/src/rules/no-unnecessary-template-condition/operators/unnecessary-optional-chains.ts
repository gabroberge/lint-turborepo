import type { TemplateContext } from "../../../workspace";
import { typescript } from "../../../workspace";
import type { UnnecessaryFinding } from "../findings/unnecessary-finding";
import type { OptionalChain } from "../template/operator-collector";
import { nullishness } from "../types/nullishness";

/**
 * The reads and calls through `?.` whose receiver is never `null` or
 * `undefined` where the template writes it, each reported from the `?.` to
 * the end of the read or the call.
 */
export function unnecessaryOptionalChains(
	context: TemplateContext,
	chains: readonly OptionalChain[]
): UnnecessaryFinding[] {
	return chains.flatMap((chain) => {
		const type = context.typeAtUse(chain.receiver);
		if (type === null || nullishness(typescript(), type) !== "never") {
			return [];
		}

		return [
			{
				data: { type: context.checker.typeToString(type) },
				kind: "unnecessaryOptionalChain",
				span: { end: chain.sourceSpan.end, start: chain.receiver.sourceSpan.end }
			}
		];
	});
}
