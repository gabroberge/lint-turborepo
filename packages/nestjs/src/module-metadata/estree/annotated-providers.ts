import { typeReferenceName } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import type { LocatedEntry } from "./located-entry";
import { moduleEntryOf } from "./module-entry-of";
import { readList } from "./read-list";

const PROVIDER_TYPES = new Set(["FactoryProvider", "Provider"]);

/**
 * The providers a variable holds when it is annotated `Provider` or
 * `FactoryProvider`, or an array of one of them: its initializer, or the
 * readable elements of its array literal. Nothing for any other annotation,
 * a qualified name included, and for a variable without an initializer.
 *
 * The type is recognized by its name, wherever it is declared, so an object
 * that is not a NestJS provider is read as an unknown entry.
 *
 * Resolves names in scope: call it while visiting.
 */
export function annotatedProviders(sourceCode: SourceCode, declarator: ESTree.VariableDeclarator): LocatedEntry[] {
	const type = declarator.id.typeAnnotation?.typeAnnotation ?? null;
	if (type === null || declarator.init === null) {
		return [];
	}

	if (isProviderType(type)) {
		return [moduleEntryOf(sourceCode, declarator.init)];
	}

	if (type.type === "TSArrayType" && isProviderType(type.elementType)) {
		return readList(declarator.init, (element) => moduleEntryOf(sourceCode, element)).entries;
	}

	return [];
}

function isProviderType(type: ESTree.TSType): boolean {
	const name = typeReferenceName(type);

	return name !== null && PROVIDER_TYPES.has(name);
}
