import type { Context, ESTree } from "@oxlint/plugins";

import { injectionSites } from "../../injection-site";
import { unwrappedForwardRefType } from "./type/unwrapped-forward-ref-type";

export function checkClass(context: Context, node: ESTree.Class): void {
	for (const site of injectionSites(node)) {
		const typeName = unwrappedForwardRefType(context.sourceCode, site);

		if (typeName !== null) {
			context.report({ data: { name: typeName.name }, messageId: "unwrappedType", node: typeName });
		}
	}
}
