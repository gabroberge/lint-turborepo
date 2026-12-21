import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { orderedFieldsVisitor } from "../../ordered-fields";
import { isOutput } from "./output/is-output";

export function lint(context: Context): VisitorWithHooks {
	return orderedFieldsVisitor(context, isOutput);
}
