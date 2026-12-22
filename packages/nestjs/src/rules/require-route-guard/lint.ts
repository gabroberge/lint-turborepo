import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { checkController } from "./check-controller";

interface Options {
	guardDecorators?: string[];
	publicDecorators?: string[];
}

export function lint(context: Context): VisitorWithHooks {
	const options = context.options[0] as Options | undefined;
	const accepted = new Set([...(options?.guardDecorators ?? []), ...(options?.publicDecorators ?? [])]);

	return {
		ClassDeclaration(node) {
			checkController(context, node, accepted);
		},
		ClassExpression(node) {
			checkController(context, node, accepted);
		}
	};
}
