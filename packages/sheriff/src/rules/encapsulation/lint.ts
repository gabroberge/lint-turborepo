import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { encapsulationVisitor } from "../../encapsulation";
import { encapsulationMessage } from "./encapsulation-message";

export function lint(context: Context): VisitorWithHooks {
	return encapsulationVisitor(context, "Encapsulation", encapsulationMessage);
}
