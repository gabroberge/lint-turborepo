import { describe, expect, it } from "vitest";

import type { TokenIdentity } from "../../../module-metadata";
import type { ClassExport } from "../export/class-export";
import type { ModuleRegistration } from "./duplicate-registration";
import { duplicateRegistration } from "./duplicate-registration";

function moduleToken(name: string, file = `/app/${name}.ts`): TokenIdentity {
	return { file, kind: "declaration", name, start: 13 };
}

/** The registration of the class by the module `name`, which exports it or not as `exported` says. */
function registered(name: string, exported: ClassExport = "absent", file?: string): ModuleRegistration {
	return { exports: exported, module: moduleToken(name, file) };
}

describe(duplicateRegistration, () => {
	describe("when one module provides the class", () => {
		it.each([
			["does not export it", "absent"],
			["exports it", "present"]
		] as const)("duplicates nothing when it %s", (_, exported) => {
			expect.assertions(1);

			expect(duplicateRegistration(moduleToken("UsersModule"), [registered("UsersModule", exported)])).toBeNull();
		});
	});

	describe("when exactly one of the modules exports the class", () => {
		const registrations = [
			registered("OrdersModule"),
			registered("UsersModule", "present"),
			registered("BillingModule")
		];

		it("duplicates nothing for the module that exports it", () => {
			expect.assertions(1);

			expect(duplicateRegistration(moduleToken("UsersModule"), registrations)).toBeNull();
		});

		it("names that module as the owner for each of the others", () => {
			expect.assertions(2);

			expect(duplicateRegistration(moduleToken("OrdersModule"), registrations)).toStrictEqual({
				others: ["BillingModule", "UsersModule"],
				owner: "UsersModule"
			});
			expect(duplicateRegistration(moduleToken("BillingModule"), registrations)).toStrictEqual({
				others: ["OrdersModule", "UsersModule"],
				owner: "UsersModule"
			});
		});
	});

	describe("when no module exports the class", () => {
		const registrations = [registered("UsersModule"), registered("OrdersModule")];

		it("gives each module the other, without an owner", () => {
			expect.assertions(2);

			expect(duplicateRegistration(moduleToken("UsersModule"), registrations)).toStrictEqual({
				others: ["OrdersModule"],
				owner: null
			});
			expect(duplicateRegistration(moduleToken("OrdersModule"), registrations)).toStrictEqual({
				others: ["UsersModule"],
				owner: null
			});
		});
	});

	describe("when several modules export the class", () => {
		const registrations = [
			registered("UsersModule", "present"),
			registered("OrdersModule", "present"),
			registered("BillingModule")
		];

		it("gives a module that exports it the others, without an owner", () => {
			expect.assertions(1);

			expect(duplicateRegistration(moduleToken("UsersModule"), registrations)).toStrictEqual({
				others: ["BillingModule", "OrdersModule"],
				owner: null
			});
		});

		it("gives a module that does not export it the others, without an owner", () => {
			expect.assertions(1);

			expect(duplicateRegistration(moduleToken("BillingModule"), registrations)).toStrictEqual({
				others: ["OrdersModule", "UsersModule"],
				owner: null
			});
		});
	});

	describe("when the exports of a module cannot be read in full", () => {
		const registrations = [registered("UsersModule", "present"), registered("OrdersModule", "unknown")];

		it("gives the one module known to export the class the other, without an owner", () => {
			expect.assertions(1);

			expect(duplicateRegistration(moduleToken("UsersModule"), registrations)).toStrictEqual({
				others: ["OrdersModule"],
				owner: null
			});
		});

		it("gives the module whose exports cannot be read the other, without an owner", () => {
			expect.assertions(1);

			expect(duplicateRegistration(moduleToken("OrdersModule"), registrations)).toStrictEqual({
				others: ["UsersModule"],
				owner: null
			});
		});
	});

	describe("when the other modules are given in any order", () => {
		it("names them in alphabetical order, each module of one name included", () => {
			expect.assertions(1);

			const registrations = [
				registered("UsersModule"),
				registered("SharedModule", "absent", "/app/b/shared.module.ts"),
				registered("OrdersModule"),
				registered("Shared", "absent", "/app/z/shared.ts"),
				registered("SharedModule", "absent", "/app/a/shared.module.ts")
			];

			expect(duplicateRegistration(moduleToken("UsersModule"), registrations)?.others).toStrictEqual([
				"OrdersModule",
				"Shared",
				"SharedModule",
				"SharedModule"
			]);
		});

		it("tells two modules of one name apart by their file", () => {
			expect.assertions(1);

			const registrations = [
				registered("SharedModule", "present", "/app/a/shared.module.ts"),
				registered("SharedModule", "absent", "/app/b/shared.module.ts")
			];
			const linted = moduleToken("SharedModule", "/app/b/shared.module.ts");

			expect(duplicateRegistration(linted, registrations)).toStrictEqual({
				others: ["SharedModule"],
				owner: "SharedModule"
			});
		});
	});
});
