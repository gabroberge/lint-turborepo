import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { orderedFieldsVisitor } from "../../ordered-fields";
import { isInjection } from "./injection/is-injection";
import { functionNamesOption } from "./options/function-names-option";

export function lint(context: Context): VisitorWithHooks {
	const functionNames = functionNamesOption(context);

	return orderedFieldsVisitor(context, (field) => isInjection(field, functionNames));
}
