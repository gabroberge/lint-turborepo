import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { orderedFieldsVisitor } from "../../ordered-fields";
import { isQuery } from "./query/is-query";

export function lint(context: Context): VisitorWithHooks {
	return orderedFieldsVisitor(context, isQuery);
}
