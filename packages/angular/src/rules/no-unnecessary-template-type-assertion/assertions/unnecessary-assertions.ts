import type { NonNullAssert } from "@angular/compiler";
import type { TypeScript } from "@gabroberge/typescript-ast";
import { hasStrictNullChecks, isNullable, unionConstituents } from "@gabroberge/typescript-ast";
import type { Type } from "typescript";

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

/**
 * Whether a type tells too little to judge an assertion on it: `any`,
 * `unknown`, a type parameter or its like, whose instantiation may be
 * nullish, and `never`, which holds no value.
 */
function isOpaque(ts: TypeScript, type: Type): boolean {
	const { Any, Instantiable, Never, Unknown } = ts.TypeFlags;

	return unionConstituents(type).some(
		(constituent) => (constituent.flags & (Any | Instantiable | Never | Unknown)) !== 0
	);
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
