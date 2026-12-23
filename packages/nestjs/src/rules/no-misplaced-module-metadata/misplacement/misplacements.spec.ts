import { describe, expect, it } from "vitest";

import type { ClassRole, DecoratorName } from "../../../managed-class";
import type { ModuleEntry } from "../../../module-metadata";
import type { ModuleArray } from "../entry/class-references";
import { misplacements } from "./misplacements";

/** A misplacement without the decorators that give the class its roles. */
interface Found {
	array: ModuleArray;
	entry: ModuleEntry;
	roles: ClassRole[];
	target: ModuleArray | null;
}

const entry: ModuleEntry = { kind: "reference", token: { kind: "import", name: "Listed", source: "./listed" } };

const DECORATORS: Record<ClassRole, string> = { controller: "Controller", module: "Module", provider: "Injectable" };

function common(name: string): DecoratorName {
	return { name, package: "@nestjs/common" };
}

/** The misplacements of one class written in `array`, under the decorator of each of `roles`, in that order. */
function misplaced(array: ModuleArray, ...roles: ClassRole[]): Found[] {
	const found = misplacements([{ array, entry }], () => roles.map((role) => common(DECORATORS[role])));

	return found.map((misplacement) => ({
		array: misplacement.array,
		entry: misplacement.entry,
		roles: misplacement.roles,
		target: misplacement.target
	}));
}

describe(misplacements, () => {
	describe("a class with one role, in an array that takes another", () => {
		it.each([
			["a module in providers", "providers", "module", "imports"],
			["a module in controllers", "controllers", "module", "imports"],
			["a provider in imports", "imports", "provider", "providers"],
			["a provider in controllers", "controllers", "provider", "providers"],
			["a controller in imports", "imports", "controller", "controllers"],
			["a controller in providers", "providers", "controller", "controllers"]
		] as const)("returns %s, with the array that takes it", (_, array, role, target) => {
			expect.assertions(1);

			expect(misplaced(array, role)).toStrictEqual([{ array, entry, roles: [role], target }]);
		});
	});

	describe("a class with several roles, none of them the one its array takes", () => {
		it("is returned without a target, its roles in alphabetical order", () => {
			expect.assertions(1);

			expect(misplaced("imports", "provider", "controller")).toStrictEqual([
				{ array: "imports", entry, roles: ["controller", "provider"], target: null }
			]);
		});
	});

	describe("a module with another role, in imports", () => {
		it.each([
			["a provider", ["module", "provider"]],
			["a controller", ["controller", "module"]],
			["a controller and a provider", ["controller", "module", "provider"]]
		] as const)("is returned without a target for a module that is %s too", (_, roles) => {
			expect.assertions(1);

			expect(misplaced("imports", ...roles)).toStrictEqual([
				{ array: "imports", entry, roles: [...roles], target: null }
			]);
		});
	});

	describe("a class in an array that takes one of its roles", () => {
		it.each([
			["a module in imports", "imports", ["module"]],
			["a controller in controllers", "controllers", ["controller"]],
			["a provider in providers", "providers", ["provider"]],
			["a controller that is a provider too, in providers", "providers", ["controller", "provider"]],
			["a controller that is a provider too, in controllers", "controllers", ["controller", "provider"]],
			["a module that is a provider too, in providers", "providers", ["module", "provider"]],
			["a module that is a controller too, in controllers", "controllers", ["controller", "module"]]
		] as const)("returns nothing for %s", (_, array, roles) => {
			expect.assertions(1);

			expect(misplaced(array, ...roles)).toStrictEqual([]);
		});
	});

	describe("a class without a decorator that gives a role", () => {
		it.each(["controllers", "imports", "providers"] as const)("returns nothing in %s", (array) => {
			expect.assertions(1);

			expect(misplacements([{ array, entry }], () => [common("Global")])).toStrictEqual([]);
		});
	});

	describe("the decorators of a misplaced class", () => {
		it("are those that give a role, each with its role, in source order", () => {
			expect.assertions(1);

			const [found] = misplacements([{ array: "imports", entry }], () => [
				common("Injectable"),
				common("Global"),
				common("Module"),
				common("Catch")
			]);

			expect(found?.decorators).toStrictEqual([
				{ name: "Injectable", role: "provider" },
				{ name: "Module", role: "module" },
				{ name: "Catch", role: "provider" }
			]);
		});
	});

	describe("several references", () => {
		it("returns the misplaced ones, each with the roles of its own class", () => {
			expect.assertions(1);

			const service: ModuleEntry = { kind: "reference", token: { kind: "string", value: "service" } };
			const found = misplacements(
				[
					{ array: "providers", entry },
					{ array: "providers", entry: service }
				],
				(listed) => {
					if (listed === entry) {
						return [common("Module")];
					}

					return [common("Injectable")];
				}
			);

			expect(found).toStrictEqual([
				{
					array: "providers",
					decorators: [{ name: "Module", role: "module" }],
					entry,
					roles: ["module"],
					target: "imports"
				}
			]);
		});
	});
});
