import type { FunctionNode } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import type { MetadataList } from "../model/metadata-list";
import type {
	DynamicModuleEntry,
	FactoryProviderEntry,
	ForwardReferenceEntry,
	InjectedToken,
	ReferenceEntry,
	SubstitutionProviderEntry,
	UnknownEntry
} from "../model/module-entry";

/**
 * A module entry read from the ESTree, with the nodes a rule reports on.
 * `node` is the element of its array, without transparent wrappers. The nodes
 * are added beside the fields of the model, which stays free of them: every
 * located entry is a `ModuleEntry`.
 */
export type LocatedEntry =
	| LocatedDynamicModuleEntry
	| LocatedForwardReferenceEntry
	| LocatedProviderEntry
	| LocatedReferenceEntry
	| LocatedUnknownEntry;

/** One position of `inject`, with the element it was read from. */
export interface LocatedInjectedToken extends InjectedToken {
	node: ESTree.Expression;
}

/** A provider object, with the object and the value of its `provide`. */
export type LocatedProviderEntry = LocatedFactoryProviderEntry | LocatedSubstitutionProviderEntry;

/** An entry that could not be read. */
export interface LocatedUnknownEntry extends UnknownEntry {
	node: ESTree.Expression;
}

interface LocatedDynamicModuleEntry extends DynamicModuleEntry {
	node: ESTree.Expression;
}

interface LocatedFactoryProviderEntry extends FactoryProviderEntry {
	/** The function written in place as `useFactory`, or `null` when it is defined elsewhere. */
	factory: FunctionNode | null;
	inject: MetadataList<LocatedInjectedToken>;
	node: ESTree.Expression;
	provide: ESTree.Expression;
}

interface LocatedForwardReferenceEntry extends ForwardReferenceEntry {
	node: ESTree.Expression;
}

interface LocatedReferenceEntry extends ReferenceEntry {
	node: ESTree.Expression;
}

interface LocatedSubstitutionProviderEntry extends SubstitutionProviderEntry {
	node: ESTree.Expression;
	provide: ESTree.Expression;
}
