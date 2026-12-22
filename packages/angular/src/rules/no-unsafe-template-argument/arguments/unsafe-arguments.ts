import type { AST } from "@angular/compiler";
import { SpreadElement } from "@angular/compiler";

import { isUnsafeAny } from "../../../unsafe-any";
import type { TemplateContext } from "../../../workspace";
import { templateInvocations } from "../template/template-invocations";
import { strictParameterType } from "./strict-parameter-type";
import type { UnsafeArgument } from "./unsafe-argument";

/**
 * The arguments typed `any` that the nodes of a template context give to a
 * parameter with a stricter type, in the calls and the pipes of the
 * template, each on the argument. The arguments from a spread on are left
 * out: what they stand for is not known.
 */
export function unsafeArguments(context: TemplateContext): UnsafeArgument[] {
	return templateInvocations(context.nodes).flatMap(({ arguments: args, node }) => {
		const signatures = context.callSignaturesOf(node);
		if (signatures === null) {
			return [];
		}

		return beforeSpread(args).flatMap((argument, index) => {
			if (!isUnsafeAny(context, argument)) {
				return [];
			}

			const parameter = strictParameterType(context, signatures, index);
			if (parameter === null) {
				return [];
			}

			return [
				{
					parameter: context.checker.typeToString(parameter),
					span: { end: argument.sourceSpan.end, start: argument.sourceSpan.start }
				}
			];
		});
	});
}

function beforeSpread(args: readonly AST[]): readonly AST[] {
	const spread = args.findIndex((argument) => argument instanceof SpreadElement);
	if (spread === -1) {
		return args;
	}

	return args.slice(0, spread);
}
