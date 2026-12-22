import type { Context, ESTree } from "@oxlint/plugins";

import { moduleDefinitionOf } from "../../module-metadata";
import { checkProvider } from "./check-provider";

export function checkModule(context: Context, node: ESTree.Class): void {
	const definition = moduleDefinitionOf(context.sourceCode, node);
	if (definition === null) {
		return;
	}

	for (const metadata of [definition.decorator, ...definition.dynamic]) {
		for (const entry of metadata.providers.entries) {
			checkProvider(context, entry);
		}
	}
}
