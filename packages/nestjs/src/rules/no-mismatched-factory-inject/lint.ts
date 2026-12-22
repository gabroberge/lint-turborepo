import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { annotatedProviders } from "../../module-metadata";
import { checkModule } from "./check-module";
import { checkProvider } from "./check-provider";

export function lint(context: Context): VisitorWithHooks {
	return {
		ClassDeclaration(node) {
			checkModule(context, node);
		},
		ClassExpression(node) {
			checkModule(context, node);
		},
		VariableDeclarator(node) {
			for (const entry of annotatedProviders(context.sourceCode, node)) {
				checkProvider(context, entry);
			}
		}
	};
}
