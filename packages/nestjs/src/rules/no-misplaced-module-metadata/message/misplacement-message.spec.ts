import { describe, expect, it } from "vitest";

import type { ClassRole } from "../../../managed-class";
import type { ModuleEntry } from "../../../module-metadata";
import type { ModuleArray } from "../entry/class-references";
import type { RoleDecorator } from "../misplacement/misplacements";
import type { MisplacementMessage } from "./misplacement-message";
import { misplacementMessage } from "./misplacement-message";

const entry: ModuleEntry = { kind: "reference", token: { kind: "import", name: "Listed", source: "./listed" } };

const injectable: RoleDecorator = { name: "Injectable", role: "provider" };

const controller: RoleDecorator = { name: "Controller", role: "controller" };

const module: RoleDecorator = { name: "Module", role: "module" };

/** The message for the class `Listed`, which has `roles`, written in `array` when `target` takes it. */
function message(
	array: ModuleArray,
	roles: ClassRole[],
	target: ModuleArray | null,
	decorators: RoleDecorator[] = []
): MisplacementMessage {
	return misplacementMessage({ array, decorators, entry, roles, target }, "Listed");
}

describe(misplacementMessage, () => {
	describe("a class in providers that another array takes", () => {
		it("says of a module that it is instantiated as a provider", () => {
			expect.assertions(1);

			expect(message("providers", ["module"], "imports")).toStrictEqual({
				data: {
					array: "providers",
					expected: "a provider",
					kind: "a module",
					name: "Listed",
					target: "imports"
				},
				messageId: "moduleAsProvider"
			});
		});

		it("says of a controller that its routes are not registered", () => {
			expect.assertions(1);

			expect(message("providers", ["controller"], "controllers")).toStrictEqual({
				data: {
					array: "providers",
					expected: "a provider",
					kind: "a controller",
					name: "Listed",
					target: "controllers"
				},
				messageId: "controllerAsProvider"
			});
		});
	});

	describe("a class in imports or controllers that another array takes", () => {
		it.each([
			["imports", "provider", "providers", "a provider", "a module"],
			["imports", "controller", "controllers", "a controller", "a module"],
			["controllers", "provider", "providers", "a provider", "a controller"],
			["controllers", "module", "imports", "a module", "a controller"]
		] as const)("names, in %s, what a %s is and what the array takes", (array, role, target, kind, expected) => {
			expect.assertions(1);

			expect(message(array, [role], target)).toStrictEqual({
				data: { array, expected, kind, name: "Listed", target },
				messageId: "misplaced"
			});
		});
	});

	describe("a module with another role, in imports", () => {
		it("names the decorator that gives the other role", () => {
			expect.assertions(1);

			expect(message("imports", ["module", "provider"], null, [injectable, module])).toStrictEqual({
				data: {
					array: "imports",
					decorators: "`@Injectable()`",
					expected: "a module",
					kind: "a module and a provider",
					name: "Listed"
				},
				messageId: "refusedModule"
			});
		});

		it("names each decorator that gives another role, in source order", () => {
			expect.assertions(1);

			const found = message("imports", ["controller", "module", "provider"], null, [
				module,
				injectable,
				controller
			]);

			expect(found.data).toMatchObject({ decorators: "`@Injectable()` and `@Controller()`" });
		});
	});

	describe("a class with several roles", () => {
		it("names each role, without a destination", () => {
			expect.assertions(1);

			expect(message("imports", ["controller", "provider"], null)).toStrictEqual({
				data: { array: "imports", expected: "a module", kind: "a controller and a provider", name: "Listed" },
				messageId: "severalRoles"
			});
		});
	});
});
