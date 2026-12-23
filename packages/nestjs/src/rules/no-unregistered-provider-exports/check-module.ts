import type { Context, ESTree } from "@oxlint/plugins";

import { lintedModule, locatedEntries } from "../../module-index";
import type { LocatedEntry, ModuleDefinition } from "../../module-metadata";
import { moduleDefinitionOf, tokenNode } from "../../module-metadata";
import { unregisteredModuleExports } from "./export/unregistered-module-exports";

export function checkModule(context: Context, node: ESTree.Class): void {
	const { sourceCode } = context;

	const definition = moduleDefinitionOf(sourceCode, node);
	if (definition === null) {
		return;
	}

	// A subclass reads from its base class every array its own `@Module` does not set.
	if (node.superClass !== null) {
		return;
	}

	for (const entry of unregistered(context, node, definition)) {
		const token = tokenNode(entry);

		context.report({
			data: { module: moduleLabel(node), token: sourceCode.getText(token) },
			messageId: "unregisteredExport",
			node: token
		});
	}
}

function moduleLabel(node: ESTree.Class): string {
	if (node.id === null) {
		return "this module";
	}

	return `\`${node.id.name}\``;
}

function unregistered(
	context: Context,
	node: ESTree.Class,
	definition: ModuleDefinition<LocatedEntry>
): LocatedEntry[] {
	const written = [definition.decorator, ...definition.dynamic].flatMap((metadata) => metadata.exports.entries);

	// The program of the project is asked for only once the file shows an export to check.
	if (written.length === 0) {
		return [];
	}

	const indexed = lintedModule(context, node);
	if (indexed === null) {
		return unregisteredModuleExports(definition, "file");
	}

	return locatedEntries(indexed, unregisteredModuleExports(indexed.definition, "program"), written);
}
