import { classDeclarations } from "@gabroberge/typescript-ast";

import type { ProgramReader, TokenIdentity } from "../module-metadata";
import { classModuleDefinition, isCompleteDefinition, isProjectFile, tokenKey } from "../module-metadata";
import { classRecord } from "./class-record";
import { instantiatedTokens } from "./instantiated-tokens";
import { listedTokens } from "./listed-tokens";
import type { IndexedClass, IndexedModule, ModuleIndex, ProviderRegistration } from "./module-index";

/**
 * The module index of a program, built in one pass over the files of its
 * project: every class is recorded, every `@Module` class is read, then each
 * module's listings and provider objects are filed under their tokens, and
 * each class under the classes that modules and enhancer decorators have
 * Nest instantiate.
 */
export function buildModuleIndex(reader: ProgramReader): ModuleIndex {
	const aliases = new Map<string, ProviderRegistration[]>();
	const classes = new Map<string, IndexedClass>();
	const modules = new Map<string, IndexedModule>();
	const registrations = new Map<string, ProviderRegistration[]>();

	const declarations = reader.program
		.getSourceFiles()
		.filter((sourceFile) => isProjectFile(reader, sourceFile))
		.flatMap((sourceFile) => classDeclarations(reader.ts, sourceFile));

	for (const declaration of declarations) {
		const record = classRecord(reader, declaration);
		const key = recordKey(record);
		if (record !== null && key !== null) {
			classes.set(key, record);
			fileModule(reader, modules, key, record);
		}
	}

	for (const module of modules.values()) {
		fileListings(classes, module);
		fileModuleInstantiations(classes, module);
		fileProviders(registrations, aliases, module);
	}

	fileEnhancerInstantiations(classes);

	return {
		aliases: (token) => filed(aliases, token) ?? [],
		classOf: (token) => filed(classes, token) ?? null,
		moduleOf: (token) => filed(modules, token) ?? null,
		modules: [...modules.values()],
		registrations: (token) => filed(registrations, token) ?? []
	};
}

function filed<Value>(map: ReadonlyMap<string, Value>, token: TokenIdentity): Value | undefined {
	const key = tokenKey(token);
	if (key === null) {
		return undefined;
	}

	return map.get(key);
}

function fileEnhancerInstantiations(classes: ReadonlyMap<string, IndexedClass>): void {
	// Nest instantiates the enhancers of the classes a module has it instantiate.
	const hosts = [...classes.values()].filter((host) => host.instantiations.length > 0);

	for (const host of hosts) {
		for (const enhancer of host.enhancers) {
			filed(classes, enhancer.token)?.instantiations.push({
				decorator: enhancer.decorator,
				host: host.token,
				kind: "enhancer"
			});
		}
	}
}

function fileListings(classes: ReadonlyMap<string, IndexedClass>, module: IndexedModule): void {
	for (const listed of listedTokens(module.definition)) {
		filed(classes, listed.token)?.listings.push({ module: module.token, role: listed.role });
	}
}

function fileModule(
	reader: ProgramReader,
	modules: Map<string, IndexedModule>,
	key: string,
	record: IndexedClass
): void {
	const definition = classModuleDefinition(reader, record.declaration);
	if (definition !== null) {
		modules.set(key, { complete: isCompleteDefinition(definition), definition, token: record.token });
	}
}

function fileModuleInstantiations(classes: ReadonlyMap<string, IndexedClass>, module: IndexedModule): void {
	for (const instantiated of instantiatedTokens(module.definition)) {
		filed(classes, instantiated.token)?.instantiations.push({
			kind: "module",
			module: module.token,
			role: instantiated.role
		});
	}
}

function fileProviders(
	registrations: Map<string, ProviderRegistration[]>,
	aliases: Map<string, ProviderRegistration[]>,
	module: IndexedModule
): void {
	const { definition } = module;
	const providers = [definition.decorator, ...definition.dynamic]
		.flatMap((metadata) => metadata.providers.entries)
		.filter((entry) => entry.kind === "provider");

	for (const provider of providers) {
		const registration = { module: module.token, provider };

		fileUnder(registrations, provider.token, registration);
		fileUnder(aliases, provider.alias ?? { kind: "unknown" }, registration);
	}
}

function fileUnder(
	filedUnder: Map<string, ProviderRegistration[]>,
	token: TokenIdentity,
	registration: ProviderRegistration
): void {
	const key = tokenKey(token);
	if (key !== null) {
		filedUnder.set(key, [...(filedUnder.get(key) ?? []), registration]);
	}
}

function recordKey(record: IndexedClass | null): string | null {
	if (record === null) {
		return null;
	}

	return tokenKey(record.token);
}
