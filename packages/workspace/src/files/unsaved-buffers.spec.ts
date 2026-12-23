import { describe, expect, it } from "vitest";

import type { UnsavedBuffers } from "./unsaved-buffers";
import { unsavedBuffers } from "./unsaved-buffers";

/** Buffers holding `unsaved` for `card.html`, modified on disk at 1. */
function withCard(): UnsavedBuffers {
	const buffers = unsavedBuffers();
	buffers.keep("card.html", "unsaved", 1);

	return buffers;
}

describe(unsavedBuffers, () => {
	describe("clear", () => {
		it("drops the buffer of every file", () => {
			expect.assertions(1);

			const buffers = withCard();
			buffers.keep("panel.html", "unsaved", 1);
			buffers.clear();

			expect([buffers.current("card.html", 1), buffers.current("panel.html", 1)]).toStrictEqual([
				undefined,
				undefined
			]);
		});

		it("gives a buffer kept afterwards a revision no buffer had before", () => {
			expect.assertions(1);

			const buffers = withCard();
			const before = buffers.current("card.html", 1)?.revision;
			buffers.clear();
			buffers.keep("card.html", "unsaved", 1);

			expect(buffers.current("card.html", 1)?.revision).not.toBe(before);
		});
	});

	describe("current", () => {
		it("gives nothing for a file without a buffer", () => {
			expect.assertions(1);

			expect(unsavedBuffers().current("card.html", 1)).toBeUndefined();
		});

		it("gives the buffer kept for the file", () => {
			expect.assertions(1);

			expect(withCard().current("card.html", 1)?.text).toBe("unsaved");
		});

		it("gives nothing once the file changed on disk", () => {
			expect.assertions(1);

			expect(withCard().current("card.html", 2)).toBeUndefined();
		});

		it("drops the buffer of a file that changed on disk for good", () => {
			expect.assertions(1);

			const buffers = withCard();
			buffers.current("card.html", 2);

			expect(buffers.current("card.html", 1)).toBeUndefined();
		});
	});

	describe("drop", () => {
		it("forgets the buffer of the file", () => {
			expect.assertions(1);

			const buffers = withCard();
			buffers.drop("card.html");

			expect(buffers.current("card.html", 1)).toBeUndefined();
		});
	});

	describe("keep", () => {
		it("gives another text another revision", () => {
			expect.assertions(1);

			const buffers = withCard();
			const before = buffers.current("card.html", 1)?.revision;
			buffers.keep("card.html", "unsaved, edited", 1);

			expect(buffers.current("card.html", 1)?.revision).not.toBe(before);
		});

		it("gives each file its own revision", () => {
			expect.assertions(1);

			const buffers = withCard();
			buffers.keep("other.html", "unsaved", 1);

			expect(buffers.current("other.html", 1)?.revision).not.toBe(buffers.current("card.html", 1)?.revision);
		});

		it("keeps the revision of the same text", () => {
			expect.assertions(1);

			const buffers = withCard();
			const before = buffers.current("card.html", 1)?.revision;
			buffers.keep("card.html", "unsaved", 1);

			expect(buffers.current("card.html", 1)?.revision).toBe(before);
		});

		it("takes the same text as written over a file that changed on disk", () => {
			expect.assertions(1);

			const buffers = withCard();
			buffers.keep("card.html", "unsaved", 2);

			expect(buffers.current("card.html", 2)?.text).toBe("unsaved");
		});
	});
});
