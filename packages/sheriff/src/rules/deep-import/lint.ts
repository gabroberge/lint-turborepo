import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { encapsulationVisitor } from "../../encapsulation";

export function lint(context: Context): VisitorWithHooks {
	return encapsulationVisitor(
		context,
		"Deep Import",
		() => "Deep import is not allowed. Use the module's index.ts or path."
	);
}
