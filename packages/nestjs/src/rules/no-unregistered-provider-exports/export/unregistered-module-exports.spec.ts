import { describe, expect, it } from "vitest";

import type { ModuleDefinition, ModuleEntry, ModuleMetadata } from "../../../module-metadata";
import { unregisteredModuleExports } from "./unregistered-module-exports";

const cache: ModuleEntry = { kind: "reference", token: { kind: "string", value: "cache" } };

const options: ModuleEntry = { kind: "reference", token: { kind: "string", value: "options" } };

const cacheProvider: ModuleEntry = { kind: "provider", token: { kind: "string", value: "cache" }, use: "useClass" };

const optionsProvider: ModuleEntry = { kind: "provider", token: { kind: "string", value: "options" }, use: "useValue" };

const importedCache: ModuleEntry = {
	kind: "reference",
	token: { kind: "import", name: "MemoryCache", source: "@cache/memory" }
};

/** A definition whose static methods were all read. */
function definition(decorator: ModuleMetadata, ...dynamic: ModuleMetadata[]): ModuleDefinition {
	return { decorator, dynamic, dynamicResolved: true };
}

/** Metadata whose resolved arrays provide `providers` and export `exported`. */
function metadata(providers: ModuleEntry[], exported: ModuleEntry[]): ModuleMetadata {
	return {
		controllers: { entries: [], resolved: true },
		exports: { entries: exported, resolved: true },
		imports: { entries: [], resolved: true },
		providers: { entries: providers, resolved: true }
	};
}

describe(unregisteredModuleExports, () => {
	describe("an export of the decorator", () => {
		it("is returned when neither the decorator nor a returned object provides it", () => {
			expect.assertions(1);

			const module = definition(metadata([cacheProvider], [cache, options]), metadata([], []));

			expect(unregisteredModuleExports(module, "file")).toStrictEqual([options]);
		});

		it("is not returned when a returned object provides it", () => {
			expect.assertions(1);

			const module = definition(metadata([], [options]), metadata([optionsProvider], []));

			expect(unregisteredModuleExports(module, "file")).toStrictEqual([]);
		});

		it("is not returned when a static method may return metadata that was not read", () => {
			expect.assertions(1);

			const module = { ...definition(metadata([], [options])), dynamicResolved: false };

			expect(unregisteredModuleExports(module, "file")).toStrictEqual([]);
		});
	});

	describe("an export of a returned object", () => {
		it("is returned when neither that object nor the decorator provides it", () => {
			expect.assertions(1);

			const module = definition(metadata([cacheProvider], []), metadata([], [cache, options]));

			expect(unregisteredModuleExports(module, "file")).toStrictEqual([options]);
		});

		it("is returned when only another returned object provides it", () => {
			expect.assertions(1);

			const module = definition(metadata([], []), metadata([optionsProvider], []), metadata([], [options]));

			expect(unregisteredModuleExports(module, "file")).toStrictEqual([options]);
		});
	});

	describe("the reading of the definition", () => {
		it("decides whether an imported name is an export to return", () => {
			expect.assertions(2);

			const module = definition(metadata([cacheProvider], [importedCache]));

			expect(unregisteredModuleExports(module, "file")).toStrictEqual([]);
			expect(unregisteredModuleExports(module, "program")).toStrictEqual([importedCache]);
		});
	});
});
