import { startOf } from "@gabroberge/oxlint-estree";
import type { Context, ESTree } from "@oxlint/plugins";

import type { LocatedEntry } from "../../module-metadata";
import { moduleDefinitionOf } from "../../module-metadata";
import { duplicatedProviders } from "./duplicate/duplicated-providers";

export function checkModule(context: Context, node: ESTree.Class): void {
	const { sourceCode } = context;

	const definition = moduleDefinitionOf(sourceCode, node);
	if (definition === null) {
		return;
	}

	for (const metadata of [definition.decorator, ...definition.dynamic]) {
		for (const { earlier, later } of duplicatedProviders(metadata.providers)) {
			const token = tokenNode(later);

			context.report({
				data: {
					line: String(sourceCode.getLocFromIndex(startOf(earlier.node)).line),
					token: sourceCode.getText(token)
				},
				messageId: "duplicateToken",
				node: token
			});
		}
	}
}

function tokenNode(entry: LocatedEntry): ESTree.Expression {
	if (entry.kind === "provider") {
		return entry.provide;
	}

	return entry.node;
}
