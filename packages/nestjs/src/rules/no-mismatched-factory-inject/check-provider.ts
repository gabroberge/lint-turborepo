import type { Context, ESTree } from "@oxlint/plugins";

import type { LocatedEntry } from "../../module-metadata";
import { factoryMismatches } from "./mismatch/factory-mismatches";

export function checkProvider(context: Context, entry: LocatedEntry): void {
	if (entry.kind !== "provider" || entry.use !== "useFactory" || entry.factory === null || !entry.inject.resolved) {
		return;
	}

	const { parameters, tokens } = factoryMismatches(entry.factory.params, entry.inject.entries);

	for (const { index, node } of parameters) {
		context.report({
			data: { index: String(index), parameter: parameterLabel(node) },
			messageId: "missingToken",
			node
		});
	}

	for (const { index, token } of tokens) {
		context.report({
			data: { index: String(index), token: context.sourceCode.getText(token.node) },
			messageId: "unusedToken",
			node: token.node
		});
	}
}

function parameterLabel(parameter: ESTree.ParamPattern): string {
	if (parameter.type === "Identifier") {
		return `\`${parameter.name}\``;
	}

	return "This parameter";
}
