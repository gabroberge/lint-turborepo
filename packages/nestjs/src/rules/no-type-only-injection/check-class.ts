import type { Context, ESTree } from "@oxlint/plugins";

import { isManagedClass } from "../../managed-class";
import { checkSite } from "./check-site";
import { injectionSites } from "./site/injection-sites";

export function checkClass(context: Context, node: ESTree.Class): void {
	if (!isManagedClass(node, context.sourceCode)) {
		return;
	}

	for (const site of injectionSites(node)) {
		checkSite(context, site);
	}
}
