import type { Context, ESTree, Suggestion } from "@oxlint/plugins";

import { lintedDeclaration, locatedEntries } from "../../module-index";
import type { LocatedEntry, ModuleDefinition, ModuleEntry } from "../../module-metadata";
import { entryToken, moduleDefinitionOf } from "../../module-metadata";
import { writtenDecorators } from "./decorator/written-decorators";
import { classNameNode } from "./entry/class-name-node";
import type { ClassReference } from "./entry/class-references";
import { classReferences } from "./entry/class-references";
import { entryMove } from "./fix/entry-move";
import { misplacementMessage } from "./message/misplacement-message";
import type { Misplacement } from "./misplacement/misplacements";
import { misplacements } from "./misplacement/misplacements";

export function checkModule(context: Context, node: ESTree.Class): void {
	const { sourceCode } = context;

	const definition = moduleDefinitionOf(sourceCode, node);
	if (definition === null) {
		return;
	}

	// The program of the project is asked for only once the file shows an entry that may name a class.
	const written = references(definition);
	if (written.length === 0) {
		return;
	}

	for (const misplacement of misplaced(context, node, written)) {
		const { entry } = misplacement;
		const name = sourceCode.getText(classNameNode(entry));

		context.report({
			...misplacementMessage(misplacement, name),
			node: entry.node,
			suggest: moves(context, misplacement, name)
		});
	}
}

function misplaced(
	context: Context,
	node: ESTree.Class,
	written: readonly ClassReference<LocatedEntry>[]
): Misplacement<LocatedEntry>[] {
	const declared = lintedDeclaration(context, node);
	const indexed = declared?.index.moduleOf(declared.token) ?? null;
	if (declared === null || indexed === null) {
		return misplacements(written, (entry) => writtenDecorators(context.sourceCode, entry));
	}

	const found = misplacements(
		references(indexed.definition),
		(entry) => declared.index.classOf(entryToken(entry))?.decorators ?? []
	);
	const located = written.map((reference) => reference.entry);

	return found.flatMap((misplacement) =>
		locatedEntries(indexed, [misplacement.entry], located).map((entry) => ({ ...misplacement, entry }))
	);
}

function moves(context: Context, misplacement: Misplacement<LocatedEntry>, name: string): Suggestion[] {
	const { entry, target } = misplacement;

	// Behind `forwardRef`, the entry is not the text its destination takes.
	if (target === null || entry.kind !== "reference") {
		return [];
	}

	const fix = entryMove(context.sourceCode, entry.node, target);
	if (fix === null) {
		return [];
	}

	return [{ data: { name, target }, fix, messageId: "moveEntry" }];
}

function references<Entry extends ModuleEntry>(definition: ModuleDefinition<Entry>): ClassReference<Entry>[] {
	return [definition.decorator, ...definition.dynamic].flatMap((metadata) => classReferences(metadata));
}
