import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { checkController } from "./check-controller";
import type { Requirements } from "./check-upload";
import type { SizeLimit } from "./size/missing-size-protection";
import type { ValidationNames } from "./upload/validation-names";

interface Options {
	requireTypeValidation?: boolean;
	sizeLimit?: SizeLimit;
	validationDecorators?: string[];
	validationPipes?: string[];
}

export function lint(context: Context): VisitorWithHooks {
	const options = context.options[0] as Options | undefined;
	const names: ValidationNames = {
		decorators: new Set(options?.validationDecorators),
		pipes: new Set(options?.validationPipes)
	};
	const required: Requirements = {
		requireTypeValidation: options?.requireTypeValidation ?? false,
		sizeLimit: options?.sizeLimit ?? "any"
	};

	return {
		ClassDeclaration(node) {
			checkController(context, node, names, required);
		},
		ClassExpression(node) {
			checkController(context, node, names, required);
		}
	};
}
