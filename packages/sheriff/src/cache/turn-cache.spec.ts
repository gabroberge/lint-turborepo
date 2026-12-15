import { nextTurn } from "@gabroberge/oxlint-testing";
import { beforeEach, describe, expect, it } from "vitest";

import type { TurnCache } from "./turn-cache";
import { turnCache } from "./turn-cache";

describe(turnCache, () => {
	let cache: TurnCache<string, number>;

	beforeEach(() => {
		cache = turnCache();
		cache.set("a", 1);
	});

	it("returns the value set in the same turn", () => {
		expect.assertions(1);

		expect(cache.get("a")).toBe(1);
	});

	it("forgets the value once the turn has ended", async () => {
		expect.assertions(1);

		await nextTurn();

		expect(cache.get("a")).toBeUndefined();
	});

	describe("value set in a later turn", () => {
		beforeEach(async () => {
			await nextTurn();
			cache.set("b", 2);
		});

		it("is forgotten at the end of that turn too", async () => {
			expect.assertions(1);

			await nextTurn();

			expect(cache.get("b")).toBeUndefined();
		});
	});
});
