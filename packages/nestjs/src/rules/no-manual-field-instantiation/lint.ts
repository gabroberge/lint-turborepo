import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { checkClass } from "./check-class";
import { allowedClassesOption } from "./options/allowed-classes-option";

export function lint(context: Context): VisitorWithHooks {
	const allowedClasses = allowedClassesOption(context);

	return {
		ClassDeclaration(node) {
			checkClass(context, node, allowedClasses);
		},
		ClassExpression(node) {
			checkClass(context, node, allowedClasses);
		}
	};
}
