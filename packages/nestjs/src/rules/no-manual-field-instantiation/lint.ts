import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import type { Binding } from "./binding/binding";
import { collectImport } from "./binding/collect-import";
import { checkClass } from "./check-class";
import { allowedClassesOption } from "./options/allowed-classes-option";

export function lint(context: Context): VisitorWithHooks {
	const allowedClasses = allowedClassesOption(context);
	const bindings = new Map<string, Binding>();

	return {
		ClassDeclaration(node) {
			checkClass(context, node, bindings, allowedClasses);
		},
		ClassExpression(node) {
			checkClass(context, node, bindings, allowedClasses);
		},
		ImportDeclaration(node) {
			collectImport(node, bindings);
		}
	};
}
