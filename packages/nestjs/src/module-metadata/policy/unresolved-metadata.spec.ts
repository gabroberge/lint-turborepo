import { describe, expect, it } from "vitest";

import { unresolvedMetadata } from "./unresolved-metadata";

describe(unresolvedMetadata, () => {
	describe("the four arrays", () => {
		it("are unresolved and empty", () => {
			expect.assertions(1);

			expect(unresolvedMetadata()).toStrictEqual({
				controllers: { entries: [], resolved: false },
				exports: { entries: [], resolved: false },
				imports: { entries: [], resolved: false },
				providers: { entries: [], resolved: false }
			});
		});

		it("are not shared between two results", () => {
			expect.assertions(1);

			expect(unresolvedMetadata().providers.entries).not.toBe(unresolvedMetadata().providers.entries);
		});
	});
});
