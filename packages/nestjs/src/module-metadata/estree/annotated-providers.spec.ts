import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { ModuleEntry } from "../model/module-entry";
import { plainEntry } from "../testing/plain-entry";
import { referenceTo } from "../testing/reference-to";
import { annotatedProviders } from "./annotated-providers";

const MAILER_PROVIDER: ModuleEntry = {
	kind: "provider",
	token: { kind: "import", name: "MAILER", source: "./imported" },
	use: "useValue"
};

/** The providers of each variable `declarations` declare, reduced to the model. */
function providers(...declarations: string[]): ModuleEntry[][] {
	const code = lines('import { MAILER, UsersService } from "./imported";', ...declarations);

	return visitCode<ModuleEntry[]>(code, "mailer.providers.ts", (context, collect) => ({
		VariableDeclarator(node) {
			collect(annotatedProviders(context.sourceCode, node).map((entry) => plainEntry(entry)));
		}
	}));
}

describe(annotatedProviders, () => {
	describe("when the variable is annotated with a provider type", () => {
		it.each([
			["Provider", "const mailer: Provider = { provide: MAILER, useValue: null };"],
			["FactoryProvider", "const mailer: FactoryProvider = { provide: MAILER, useValue: null };"],
			[
				"a provider type with a type argument",
				"const mailer: FactoryProvider<Mailer> = { provide: MAILER, useValue: null };"
			],
			["a parenthesized provider type", "const mailer: (Provider) = { provide: MAILER, useValue: null };"]
		])("reads the initializer of a variable annotated %s", (_, declaration) => {
			expect.assertions(1);

			expect(providers(declaration)).toStrictEqual([[MAILER_PROVIDER]]);
		});

		it("reads a class written by name as a reference", () => {
			expect.assertions(1);

			expect(providers("const users: Provider = UsersService;")).toStrictEqual([[referenceTo("UsersService")]]);
		});

		it("reads an object that is not a provider as an unknown entry", () => {
			expect.assertions(1);

			expect(providers('const billing: Provider = { name: "stripe" };')).toStrictEqual([[{ kind: "unknown" }]]);
		});
	});

	describe("when the variable is annotated with an array of a provider type", () => {
		it("reads each element of the array", () => {
			expect.assertions(1);

			const declaration = "const all: Provider[] = [UsersService, { provide: MAILER, useValue: null }];";

			expect(providers(declaration)).toStrictEqual([[referenceTo("UsersService"), MAILER_PROVIDER]]);
		});

		it("reads the elements beside a spread", () => {
			expect.assertions(1);

			const declaration = "const all: FactoryProvider[] = [...others, { provide: MAILER, useValue: null }];";

			expect(providers(declaration)).toStrictEqual([[MAILER_PROVIDER]]);
		});

		it("reads nothing from an initializer that is not an array literal", () => {
			expect.assertions(1);

			expect(providers("const all: Provider[] = createProviders();")).toStrictEqual([[]]);
		});
	});

	describe("when the variable is not annotated with a provider type", () => {
		it.each([
			["no annotation", "const mailer = { provide: MAILER, useValue: null };"],
			["another type", "const mailer: ValueProvider = { provide: MAILER, useValue: null };"],
			["a qualified name", "const mailer: nest.Provider = { provide: MAILER, useValue: null };"],
			["an array of another type", "const all: ValueProvider[] = [{ provide: MAILER, useValue: null }];"],
			["a provider type without an initializer", "let mailer: Provider;"]
		])("reads nothing for %s", (_, declaration) => {
			expect.assertions(1);

			expect(providers(declaration)).toStrictEqual([[]]);
		});
	});
});
