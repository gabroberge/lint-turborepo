import { describe, expect, it } from "vitest";

import { startWithFunctionMetadata } from "../testing/start-with-function-metadata";

describe("startup of Nest with a type-only injected class", () => {
	describe("when the constructor metadata holds Function in place of the class", () => {
		it("fails to resolve the dependency, naming Function", async () => {
			expect.assertions(1);

			await expect(startWithFunctionMetadata()).rejects.toThrow(
				"Nest can't resolve dependencies of the UsersFacade (?). Please make sure that the argument Function at index [0] is available in the AppModule module."
			);
		});
	});
});
