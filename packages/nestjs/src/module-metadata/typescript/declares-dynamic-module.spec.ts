import { classFrom } from "@gabroberge/typescript-ast";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { declaresDynamicModule } from "./declares-dynamic-module";
import { staticMethods } from "./static-methods";

/** Whether the static method `forRoot` declared with `signature` is annotated as returning a dynamic module. */
function declares(signature: string): boolean {
	const [method] = staticMethods(
		ts,
		classFrom(ts, `class DatabaseModule { static forRoot${signature} { return build(); } }`)
	);
	if (method === undefined) {
		throw new Error("expected a static method");
	}

	return declaresDynamicModule(ts, method);
}

describe(declaresDynamicModule, () => {
	describe("when the function is annotated with a dynamic module", () => {
		it.each(["(): DynamicModule", "(): Promise<DynamicModule>"])("returns true for %s", (signature) => {
			expect.assertions(1);

			expect(declares(signature)).toBe(true);
		});
	});

	describe("when the function is annotated with anything else or not at all", () => {
		it.each(["()", "(): Provider[]", "(): Promise<Provider>", "(): nest.DynamicModule", "(): DynamicModule[]"])(
			"returns false for %s",
			(signature) => {
				expect.assertions(1);

				expect(declares(signature)).toBe(false);
			}
		);
	});
});
