import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { orderedFieldsVisitor } from "../../ordered-fields";
import { initializesWithoutInstanceCode } from "../../reactive";
import { isComputed } from "./computed/is-computed";

export function lint(context: Context): VisitorWithHooks {
	return orderedFieldsVisitor(context, isComputed, (fields) => fields.every(initializesWithoutInstanceCode));
}
