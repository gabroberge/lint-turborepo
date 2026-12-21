import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { orderedFieldsVisitor } from "../../ordered-fields";
import { dependencyGroups } from "./signal/dependency-groups";
import { isSignal } from "./signal/is-signal";
import { readsInstanceByName } from "./signal/reads-instance-by-name";

export function lint(context: Context): VisitorWithHooks {
	return orderedFieldsVisitor(context, isSignal, (fields) => fields.every(readsInstanceByName), dependencyGroups);
}
