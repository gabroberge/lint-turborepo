import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { lifecycleHooks } from "./lifecycle-hooks";

/** The names of the lifecycle hooks of a class with the members `members`. */
function hooks(...members: string[]): string[] {
	const code = lines("abstract class TenantConnection {", ...members.map((member) => `\t${member}`), "}");

	return visitCode<string>(code, "tenant-connection.ts", (_, collect) => ({
		ClassDeclaration(node) {
			for (const hook of lifecycleHooks(node)) {
				collect(hook.name);
			}
		}
	}));
}

describe(lifecycleHooks, () => {
	describe("when the class declares methods named like a hook", () => {
		it.each([
			"onModuleInit",
			"onApplicationBootstrap",
			"onModuleDestroy",
			"beforeApplicationShutdown",
			"onApplicationShutdown"
		])("returns %s", (name) => {
			expect.assertions(1);

			expect(hooks(`${name}() {}`)).toStrictEqual([name]);
		});

		it("returns an async method", () => {
			expect.assertions(1);

			expect(hooks("async onModuleInit(): Promise<void> {}")).toStrictEqual(["onModuleInit"]);
		});

		it("returns the hooks in source order, among other members", () => {
			expect.assertions(1);

			const found = hooks("onModuleDestroy() {}", "connect() {}", "private pool = null;", "onModuleInit() {}");

			expect(found).toStrictEqual(["onModuleDestroy", "onModuleInit"]);
		});
	});

	describe("when no member is a hook method", () => {
		it.each([
			["a method of another name", "connect() {}"],
			["a static method", "static onModuleInit() {}"],
			["an abstract method", "abstract onModuleInit(): void;"],
			["a getter", "get onModuleInit() { return null; }"],
			["a property", "onModuleInit = () => {};"],
			["a private name", "#onModuleInit() {}"],
			["a computed name", '["onModuleInit"]() {}'],
			["a quoted name", '"onModuleInit"() {}'],
			["no member", ""]
		])("returns nothing for %s", (_, member) => {
			expect.assertions(1);

			expect(hooks(member)).toStrictEqual([]);
		});
	});
});
