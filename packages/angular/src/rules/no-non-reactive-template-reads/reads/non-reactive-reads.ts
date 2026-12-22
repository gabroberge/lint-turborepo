import type { TemplateContext } from "../../../workspace";
import { memberChain } from "../template/member-chain";
import { templateReads } from "../template/template-reads";
import { firstMutableRead } from "./first-mutable-read";
import type { NonReactiveRead } from "./non-reactive-read";

/**
 * The reads of mutable state without a signal in the nodes of a template
 * context. Of the reads that lead from the component to a value, only the
 * first mutable one is given: what follows it is no more reactive.
 */
export function nonReactiveReads(context: TemplateContext): NonReactiveRead[] {
	return templateReads(context.nodes).flatMap((read) => {
		const chain = memberChain(read);
		if (chain === null || firstMutableRead(context, chain) !== read) {
			return [];
		}

		return [{ path: chain.map((member) => member.name).join("."), span: read.nameSpan }];
	});
}
