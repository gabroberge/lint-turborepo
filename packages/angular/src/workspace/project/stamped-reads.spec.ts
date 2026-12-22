import { describe, expect, it } from "vitest";

import type { StampedReads } from "./stamped-reads";
import { stampedReads } from "./stamped-reads";

interface Reads {
	reads: StampedReads<string>;
	stamps: Map<string, string>;
}

/** Reads of `card.ts` and `card.html`, stamped by `stamps`. */
function cardReads(): Reads {
	const stamps = new Map([
		["card.html", "1"],
		["card.ts", "1"]
	]);
	const reads = stampedReads<string>((file) => stamps.get(file) ?? "");
	reads.set("card.html", "template");
	reads.set("card.ts", "component");

	return { reads, stamps };
}

describe(stampedReads, () => {
	describe("get", () => {
		it("gives what was read from the file", () => {
			expect.assertions(1);

			expect(cardReads().reads.get("card.ts")).toBe("component");
		});

		it("gives nothing for a file that was not read", () => {
			expect.assertions(1);

			expect(cardReads().reads.get("other.ts")).toBeUndefined();
		});

		it("still gives what was read from a file whose stamp changed, until it is forgotten", () => {
			expect.assertions(1);

			const { reads, stamps } = cardReads();
			stamps.set("card.ts", "2");

			expect(reads.get("card.ts")).toBe("component");
		});
	});

	describe("forgetChanged", () => {
		it("gives nothing while no stamp changed", () => {
			expect.assertions(1);

			expect([...cardReads().reads.forgetChanged()]).toStrictEqual([]);
		});

		it("gives what was read from the files whose stamp changed", () => {
			expect.assertions(1);

			const { reads, stamps } = cardReads();
			stamps.set("card.ts", "2");

			expect([...reads.forgetChanged()]).toStrictEqual([["card.ts", "component"]]);
		});

		it("forgets the files whose stamp changed", () => {
			expect.assertions(1);

			const { reads, stamps } = cardReads();
			stamps.set("card.ts", "2");
			reads.forgetChanged();

			expect(reads.get("card.ts")).toBeUndefined();
		});

		it("keeps the files whose stamp did not change", () => {
			expect.assertions(1);

			const { reads, stamps } = cardReads();
			stamps.set("card.ts", "2");
			reads.forgetChanged();

			expect(reads.get("card.html")).toBe("template");
		});

		it("takes the stamp a file has when it is read again", () => {
			expect.assertions(1);

			const { reads, stamps } = cardReads();
			stamps.set("card.ts", "2");
			reads.set("card.ts", "component, edited");

			expect([...reads.forgetChanged()]).toStrictEqual([]);
		});
	});
});
