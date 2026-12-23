import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { checkController } from "./check-controller";

interface Options {
	statusDecorators?: string[];
}

export function lint(context: Context): VisitorWithHooks {
	const options = context.options[0] as Options | undefined;
	const statusDecorators = new Set(options?.statusDecorators ?? []);

	return {
		ClassDeclaration(node) {
			checkController(context, node, statusDecorators);
		},
		ClassExpression(node) {
			checkController(context, node, statusDecorators);
		}
	};
}
