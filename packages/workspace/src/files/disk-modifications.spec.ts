import { withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { utimesSync } from "node:fs";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";

import type { DiskModifications } from "./disk-modifications";
import { diskModifications } from "./disk-modifications";

function touch(file: string): void {
	utimesSync(file, new Date(2000), new Date(2000));
}

/** Run `run` with modifications read every `interval` milliseconds, and a file modified at 1000. */
function withCard<Result>(interval: number, run: (disk: DiskModifications, card: string) => Result): Result {
	return withTemporaryDirectory(tmpdir(), { "card.html": "" }, (directory) => {
		const card = `${directory}/card.html`;
		utimesSync(card, new Date(1000), new Date(1000));

		return run(diskModifications(interval), card);
	});
}

describe(diskModifications, () => {
	describe("last", () => {
		it("reads the modification time of a file it never read", () => {
			expect.assertions(1);

			expect(withCard(60_000, (disk, card) => disk.last(card))).toBe(1000);
		});

		it("gives the time it read while the interval has not passed", () => {
			expect.assertions(1);

			const modified = withCard(60_000, (disk, card) => {
				disk.last(card);
				touch(card);

				return disk.last(card);
			});

			expect(modified).toBe(1000);
		});

		it("reads the time again once the interval has passed", () => {
			expect.assertions(1);

			const modified = withCard(0, (disk, card) => {
				disk.last(card);
				touch(card);

				return disk.last(card);
			});

			expect(modified).toBe(2000);
		});

		it("gives the time of the last check", () => {
			expect.assertions(1);

			const modified = withCard(60_000, (disk, card) => {
				disk.last(card);
				touch(card);
				disk.check(card);

				return disk.last(card);
			});

			expect(modified).toBe(2000);
		});
	});

	describe("clear", () => {
		it("reads the time of a file again before the interval has passed", () => {
			expect.assertions(1);

			const modified = withCard(60_000, (disk, card) => {
				disk.last(card);
				touch(card);
				disk.clear();

				return disk.last(card);
			});

			expect(modified).toBe(2000);
		});
	});

	describe("check", () => {
		it("reads the time whatever the interval", () => {
			expect.assertions(1);

			const modified = withCard(60_000, (disk, card) => {
				disk.last(card);
				touch(card);

				return disk.check(card);
			});

			expect(modified).toBe(2000);
		});
	});
});
