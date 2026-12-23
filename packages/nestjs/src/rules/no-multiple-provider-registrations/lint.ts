import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { checkModule } from "./check-module";

interface Options {
	allowedProviders?: string[];
}

export function lint(context: Context): VisitorWithHooks {
	const options = context.options[0] as Options | undefined;
	const allowedProviders = new Set(options?.allowedProviders ?? []);

	return {
		ClassDeclaration(node) {
			checkModule(context, node, allowedProviders);
		},
		ClassExpression(node) {
			checkModule(context, node, allowedProviders);
		}
	};
}
