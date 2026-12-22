import { stringificationOf } from "@gabroberge/typescript-ast";

import { isSignal } from "../../../signals";
import type { TemplateContext } from "../../../workspace";
import { typescript, unparenthesized } from "../../../workspace";
import { templateSubstitutions } from "../template/template-substitutions";
import type { PoorSubstitution } from "./poor-substitution";
import { reportedKinds } from "./reported-kinds";
import type { Substitution } from "./substitution";

/**
 * The expressions that the nodes of a template context convert to a string
 * that is not useful text, in the order the template writes them. A signal
 * that is not called is left to Angular's NG8109 where an interpolation
 * writes it alone.
 */
export function poorSubstitutions(context: TemplateContext): PoorSubstitution[] {
	return templateSubstitutions(context.nodes).flatMap((substitution) => judged(context, substitution));
}

/** The judgement of a substitution, or none when its type converts to useful text or is not known. */
function judged(context: TemplateContext, { expression, place }: Substitution): PoorSubstitution[] {
	const type = context.typeOf(unparenthesized(expression));
	if (type === null) {
		return [];
	}

	if (place === "interpolation" && isSignal(type, context.checker)) {
		return [];
	}

	const kinds = reportedKinds(stringificationOf(typescript(), context.checker, type).poor, place);
	if (kinds.size === 0) {
		return [];
	}

	return [
		{
			kinds,
			place,
			span: { end: expression.sourceSpan.end, start: expression.sourceSpan.start },
			type: context.checker.typeToString(type)
		}
	];
}
