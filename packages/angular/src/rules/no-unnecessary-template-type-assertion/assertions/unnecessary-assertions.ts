import type { NonNullAssert } from "@angular/compiler";
import { hasStrictNullChecks, isNullable, isOpaque } from "@gabroberge/typescript-ast";

import type { TemplateContext } from "../../../workspace";
import { typescript } from "../../../workspace";
import { isOptionalChain } from "../template/is-optional-chain";
import { templateAssertions } from "../template/template-assertions";
import type { UnnecessaryAssertion } from "./unnecessary-assertion";

/**
 * The non-null assertions of a template context whose operand is never
 * `null` or `undefined` where the template writes it, in the order of the
 * template. None when the project does not enable `strictNullChecks`, since
 * its types then say nothing of `null` and `undefined`.
 */
export function unnecessaryAssertions(context: TemplateContext): UnnecessaryAssertion[] {
	if (!hasStrictNullChecks(context.compilerOptions)) {
		return [];
	}

	return templateAssertions(context.nodes).flatMap((assertion) => judged(context, assertion));
}

/** The judgement of an assertion, or none when its operand may be nullish, is not judged or holds no value. */
function judged(context: TemplateContext, assertion: NonNullAssert): UnnecessaryAssertion[] {
	const ts = typescript();
	const type = context.typeAtUse(assertion.expression);
	if (type === null || isOpaque(ts, type) || isNullable(ts, type) || isOptionalChain(assertion.expression)) {
		return [];
	}

	return [
		{
			span: { end: assertion.sourceSpan.end, start: assertion.sourceSpan.start },
			type: context.checker.typeToString(type)
		}
	];
}
