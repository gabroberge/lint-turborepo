import { withTemporaryDirectory, writeFileLater } from "@gabroberge/oxlint-testing";
import { rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";

import type { WorkspaceFiles } from "./workspace-files";
import { workspaceFiles } from "./workspace-files";

/** Run `run` with workspace files that check the disk every `interval` milliseconds, and a file holding `saved`. */
function withCard<Result>(interval: number, run: (files: WorkspaceFiles, card: string) => Result): Result {
	return withTemporaryDirectory(tmpdir(), { "card.html": "saved" }, (directory) =>
		run(workspaceFiles(interval), `${directory}/card.html`)
	);
}

describe(workspaceFiles, () => {
	describe("exists", () => {
		it("gives true for a file on disk", () => {
			expect.assertions(1);

			expect(withCard(0, (files, card) => files.exists(card))).toBe(true);
		});

		it("gives false for a file that does not exist", () => {
			expect.assertions(1);

			expect(workspaceFiles(0).exists("/missing/card.html")).toBe(false);
		});

		it("gives false once the file is removed", () => {
			expect.assertions(1);

			const exists = withCard(0, (files, card) => {
				files.exists(card);
				rmSync(card);

				return files.exists(card);
			});

			expect(exists).toBe(false);
		});

		it("keeps its answer for the disk check interval", () => {
			expect.assertions(1);

			const exists = withCard(60_000, (files, card) => {
				files.exists(card);
				rmSync(card);

				return files.exists(card);
			});

			expect(exists).toBe(true);
		});
	});

	describe("reset", () => {
		it("gives the file on disk for a file that had an unsaved buffer", () => {
			expect.assertions(1);

			const text = withCard(0, (files, card) => {
				files.lint(card, "unsaved");
				files.reset();

				return files.text(card);
			});

			expect(text).toBe("saved");
		});

		it("gives a file the stamp of the file on disk", () => {
			expect.assertions(1);

			const stamps = withCard(0, (files, card) => {
				const saved = files.stamp(card);
				files.lint(card, "unsaved");
				files.reset();

				return [saved, files.stamp(card)];
			});

			expect(stamps[0]).toBe(stamps[1]);
		});

		it("reads the modification time of a file again within the disk check interval", () => {
			expect.assertions(1);

			const stamps = withCard(60_000, (files, card) => {
				const before = files.stamp(card);
				writeFileLater(card, "saved again");
				files.reset();

				return [before, files.stamp(card)];
			});

			expect(stamps[0]).not.toBe(stamps[1]);
		});

		it("takes an unsaved buffer linted afterwards", () => {
			expect.assertions(1);

			const text = withCard(0, (files, card) => {
				files.lint(card, "unsaved");
				files.reset();
				files.lint(card, "unsaved");

				return files.text(card);
			});

			expect(text).toBe("unsaved");
		});
	});

	describe("text", () => {
		it("reads a file from disk", () => {
			expect.assertions(1);

			expect(withCard(0, (files, card) => files.text(card))).toBe("saved");
		});

		it("gives nothing for a file that does not exist", () => {
			expect.assertions(1);

			expect(workspaceFiles(0).text("/missing/card.html")).toBeUndefined();
		});

		it("gives the linted text when it differs from the file on disk", () => {
			expect.assertions(1);

			const text = withCard(0, (files, card) => {
				files.lint(card, "unsaved");

				return files.text(card);
			});

			expect(text).toBe("unsaved");
		});

		it("gives the file on disk once it changed since the text was linted", () => {
			expect.assertions(1);

			const text = withCard(0, (files, card) => {
				files.lint(card, "unsaved");
				writeFileLater(card, "saved again");

				return files.text(card);
			});

			expect(text).toBe("saved again");
		});

		it("keeps a text linted again after its file changed on disk", () => {
			expect.assertions(1);

			const text = withCard(0, (files, card) => {
				files.lint(card, "unsaved");
				writeFileLater(card, "saved again");
				files.lint(card, "unsaved");

				return files.text(card);
			});

			expect(text).toBe("unsaved");
		});
	});

	describe("stamp", () => {
		it("stays the same while the file does not change", () => {
			expect.assertions(1);

			const stamps = withCard(0, (files, card) => [files.stamp(card), files.stamp(card)]);

			expect(stamps[0]).toBe(stamps[1]);
		});

		it.each([
			[
				"a text that differs from the file on disk is linted",
				(files: WorkspaceFiles, card: string): void => {
					files.lint(card, "unsaved");
				}
			],
			[
				"the file changes on disk",
				(_files: WorkspaceFiles, card: string): void => {
					writeFileLater(card, "saved again");
				}
			]
		])("changes when %s", (_name, change) => {
			expect.assertions(1);

			const stamps = withCard(0, (files, card) => {
				const before = files.stamp(card);
				change(files, card);

				return [before, files.stamp(card)];
			});

			expect(stamps[0]).not.toBe(stamps[1]);
		});

		it("changes when another unsaved text is linted", () => {
			expect.assertions(1);

			const stamps = withCard(0, (files, card) => {
				files.lint(card, "unsaved");
				const before = files.stamp(card);
				files.lint(card, "unsaved, edited");

				return [before, files.stamp(card)];
			});

			expect(stamps[0]).not.toBe(stamps[1]);
		});

		it("goes back to the stamp of the file on disk once the file is linted as saved", () => {
			expect.assertions(1);

			const stamps = withCard(0, (files, card) => {
				const saved = files.stamp(card);
				files.lint(card, "unsaved");
				files.lint(card, "saved");

				return [saved, files.stamp(card)];
			});

			expect(stamps[0]).toBe(stamps[1]);
		});
	});

	describe("within the disk check interval", () => {
		it("does not read the modification time of a file again", () => {
			expect.assertions(1);

			const stamps = withCard(60_000, (files, card) => {
				const before = files.stamp(card);
				writeFileLater(card, "saved again");

				return [before, files.stamp(card)];
			});

			expect(stamps[0]).toBe(stamps[1]);
		});

		it("still reads the modification time of a file when it is linted", () => {
			expect.assertions(1);

			const stamps = withCard(60_000, (files, card) => {
				const before = files.stamp(card);
				writeFileLater(card, "saved again");
				files.lint(card, "saved again");

				return [before, files.stamp(card)];
			});

			expect(stamps[0]).not.toBe(stamps[1]);
		});
	});
});
