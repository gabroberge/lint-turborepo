import type { InjectionScope } from "../../injection-scope";
import type {
	DynamicModuleEntry,
	FactoryProviderEntry,
	ForwardReferenceEntry,
	ReferenceEntry,
	SubstitutionProviderEntry,
	UnknownEntry
} from "../model/module-entry";
import type { TokenIdentity } from "../model/token-identity";

/** Where an entry is written as an element of an array: the file, and the offset of the element without its wrappers. */
export interface EntrySource {
	file: string;
	start: number;
}

/**
 * What `useExisting` names, the token the provider object is another name
 * of, written as the token or as `forwardRef(() => token)`: unknown when it
 * has no known identity, `null` for a provider that supplies its token
 * another way.
 */
export interface ProviderAlias {
	alias: TokenIdentity | null;
}

/**
 * What `useClass` names, the class Nest instantiates for the token of the
 * provider object: unknown when it is not a name with a known identity,
 * `null` for a provider that supplies its token another way.
 */
export interface ProviderImplementation {
	implementation: TokenIdentity | null;
}

/** The scope a provider object sets with `scope`, `null` when it sets none. */
export interface ProviderScope {
	scope: InjectionScope | null;
}

/**
 * A module entry read from a TypeScript program. The fields it adds sit
 * beside those of the model, which stays free of them: every read entry is a
 * `ModuleEntry`.
 */
export type ReadEntry = DynamicModuleEntry | ForwardReferenceEntry | ReadProviderEntry | ReferenceEntry | UnknownEntry;

/** A provider object, with the scope it sets, the class it has Nest instantiate and the token it is another name of. */
export type ReadProviderEntry = ProviderAlias &
	ProviderImplementation &
	ProviderScope &
	(FactoryProviderEntry | SubstitutionProviderEntry);

/**
 * A read entry with the place of the array element it comes from. For a
 * provider object or a dynamic module call held by a constant, that is the
 * name written in the array, not the object or the call.
 */
export type SourcedEntry = EntrySource & ReadEntry;

/** A provider object with the place of the array element it comes from. */
export type SourcedProviderEntry = EntrySource & ReadProviderEntry;
