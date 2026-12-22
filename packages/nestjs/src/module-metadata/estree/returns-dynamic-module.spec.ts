import { describe, expect, it } from "vitest";

import { visitStaticFunctions } from "../testing/visit-static-functions";
import { returnsDynamicModule } from "./returns-dynamic-module";

/** Whether the static member of a class is annotated as returning a dynamic module. */
function annotated(member: string): boolean | undefined {
	const [found] = visitStaticFunctions(["class DatabaseModule {", member, "}"], (_, __, method) =>
		returnsDynamicModule(method)
	);

	return found;
}

describe(returnsDynamicModule, () => {
	describe("when the return type names DynamicModule", () => {
		it.each([
			["DynamicModule", "static forRoot(): DynamicModule { return build(); }"],
			["a promise of DynamicModule", "static async forRoot(): Promise<DynamicModule> { return build(); }"],
			["DynamicModule on an arrow", "static forRoot = (): DynamicModule => build();"]
		])("returns true for %s", (_, member) => {
			expect.assertions(1);

			expect(annotated(member)).toBe(true);
		});
	});

	describe("when the return type is anything else", () => {
		it.each([
			["no annotation", "static forRoot() { return build(); }"],
			["another type", "static create(): DatabaseModule { return build(); }"],
			["a promise of another type", "static async create(): Promise<Connection> { return build(); }"],
			["a promise without an argument", "static async create(): Promise { return build(); }"],
			["a union", "static forRoot(): DynamicModule | null { return build(); }"],
			["an array of DynamicModule", "static forRoot(): Array<DynamicModule> { return build(); }"]
		])("returns false for %s", (_, member) => {
			expect.assertions(1);

			expect(annotated(member)).toBe(false);
		});
	});
});
