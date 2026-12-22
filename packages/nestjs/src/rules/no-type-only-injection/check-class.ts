import type { Context, ESTree } from "@oxlint/plugins";

import { injectionSites } from "../../injection-site";
import { isManagedClass } from "../../managed-class";
import { checkSite } from "./check-site";

export function checkClass(context: Context, node: ESTree.Class): void {
	if (!isManagedClass(node, context.sourceCode)) {
		return;
	}

	for (const site of injectionSites(node)) {
		checkSite(context, site);
	}
}
