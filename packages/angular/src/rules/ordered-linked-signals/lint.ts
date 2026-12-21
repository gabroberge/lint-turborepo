import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { orderedFieldsVisitor } from "../../ordered-fields";
import { initializesWithoutInstanceCode } from "../../reactive";
import { isLinkedSignal } from "./linked-signal/is-linked-signal";
import { optionsInitializeWithoutInstanceCode } from "./linked-signal/options-initialize-without-instance-code";

export function lint(context: Context): VisitorWithHooks {
	return orderedFieldsVisitor(context, isLinkedSignal, (fields) =>
		fields.every((field) => initializesWithoutInstanceCode(field) || optionsInitializeWithoutInstanceCode(field))
	);
}
