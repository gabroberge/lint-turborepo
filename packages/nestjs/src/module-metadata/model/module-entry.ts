import type { MetadataList } from "./metadata-list";
import type { TokenIdentity } from "./token-identity";

/** `ConfigModule.forRoot()`: `method` called on the module class `token`. */
export interface DynamicModuleEntry {
	kind: "dynamic-module";
	method: string;
	token: TokenIdentity;
}

/** `{ provide, useFactory, inject }`. A provider without `inject` has a resolved empty list. */
export interface FactoryProviderEntry {
	inject: MetadataList<InjectedToken>;
	kind: "provider";
	token: TokenIdentity;
	use: "useFactory";
}

/** `forwardRef(() => X)`, read as `X`. */
export interface ForwardReferenceEntry {
	kind: "forward-reference";
	token: TokenIdentity;
}

/** One position of a factory's `inject`: a token, or the `token` of `{ token, optional }`. */
export interface InjectedToken {
	token: TokenIdentity;
}

/** One element of `providers`, `imports`, `controllers` or `exports`. */
export type ModuleEntry =
	| DynamicModuleEntry
	| FactoryProviderEntry
	| ForwardReferenceEntry
	| ReferenceEntry
	| SubstitutionProviderEntry
	| UnknownEntry;

/** A class or a token written by name or as a string. Its token is never `unknown`. */
export interface ReferenceEntry {
	kind: "reference";
	token: TokenIdentity;
}

/** `{ provide, useClass }`, `{ provide, useExisting }` or `{ provide, useValue }`. */
export interface SubstitutionProviderEntry {
	kind: "provider";
	token: TokenIdentity;
	use: "useClass" | "useExisting" | "useValue";
}

/** Anything else: a call, a conditional, a name bound to something that is not a token, a provider object that cannot be read. */
export interface UnknownEntry {
	kind: "unknown";
}
