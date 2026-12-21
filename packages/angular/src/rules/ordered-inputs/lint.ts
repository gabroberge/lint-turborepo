import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { orderedFieldsVisitor } from "../../ordered-fields";
import { isInput } from "./input/is-input";

export function lint(context: Context): VisitorWithHooks {
	return orderedFieldsVisitor(context, isInput);
}
