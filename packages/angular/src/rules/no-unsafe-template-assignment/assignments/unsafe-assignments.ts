import type { AST } from "@angular/compiler";
import { ASTWithSource } from "@angular/compiler";
import { isAnyOrUnknown } from "@gabroberge/typescript-ast";

import { isUnsafeAny } from "../../../unsafe-any";
import type { TemplateContext } from "../../../workspace";
import { typescript } from "../../../workspace";
import { templateBindings } from "../template/template-bindings";
import type { UnsafeAssignment } from "./unsafe-assignment";

/**
 * The expressions typed `any` that the nodes of a template context bind to
 * an input whose accepted type is neither `any` nor `unknown`, each on the
 * bound expression.
 */
export function unsafeAssignments(context: TemplateContext): UnsafeAssignment[] {
	return templateBindings(context.nodes).flatMap((binding) => {
		if (!(binding.value instanceof ASTWithSource)) {
			return [];
		}

		const expression = binding.value.ast as AST;
		if (!isUnsafeAny(context, expression)) {
			return [];
		}

		const accepted = context.acceptedTypeOf(binding);
		if (accepted === null || isAnyOrUnknown(typescript(), accepted)) {
			return [];
		}

		return [
			{
				accepted: context.checker.typeToString(accepted),
				input: binding.name,
				span: { end: expression.sourceSpan.end, start: expression.sourceSpan.start }
			}
		];
	});
}
