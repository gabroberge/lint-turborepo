import { describe, expect, it } from "vitest";

import { parsedCard } from "./parsed-card";

describe(parsedCard, { timeout: 30_000 }, () => {
	it("gives the Card class of the typed card.ts", () => {
		expect.assertions(1);

		const { card } = parsedCard();

		expect(card.id?.name).toBe("Card");
	});
});
