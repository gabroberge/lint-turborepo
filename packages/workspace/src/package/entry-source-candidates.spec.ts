import { describe, expect, it } from "vitest";

import { entrySourceCandidates } from "./entry-source-candidates";

const BUILT = { outDir: "/repo/dist", rootDir: "/repo/src" };
const UNROOTED = { outDir: "/repo/dist", rootDir: undefined };

describe(entrySourceCandidates, () => {
	describe("an entry point of the output directory", () => {
		it("gives the sources at the same place under the root directory", () => {
			expect.assertions(1);

			expect(entrySourceCandidates("/repo/dist/mail/index.js", BUILT)).toStrictEqual([
				"/repo/src/mail/index.ts",
				"/repo/src/mail/index.tsx",
				"/repo/src/mail/index.mts",
				"/repo/src/mail/index.cts"
			]);
		});

		it.each(["/repo/dist/index.d.ts", "/repo/dist/index.d.mts", "/repo/dist/index.cjs"])(
			"reads %s as the output of index",
			(target) => {
				expect.assertions(1);

				expect(entrySourceCandidates(target, BUILT)).toContain("/repo/src/index.ts");
			}
		);

		it("gives nothing in a project that declares no root directory", () => {
			expect.assertions(1);

			expect(entrySourceCandidates("/repo/dist/index.js", UNROOTED)).toStrictEqual([]);
		});
	});

	describe("an entry point outside the output directory", () => {
		it("gives a source file itself", () => {
			expect.assertions(1);

			expect(entrySourceCandidates("/repo/src/index.ts", BUILT)).toContain("/repo/src/index.ts");
		});

		it("gives the sources beside a script", () => {
			expect.assertions(1);

			expect(entrySourceCandidates("/repo/index.js", BUILT)).toContain("/repo/index.ts");
		});

		it("gives the sources beside a script in a project that declares no root directory", () => {
			expect.assertions(1);

			expect(entrySourceCandidates("/repo/index.js", UNROOTED)).toContain("/repo/index.ts");
		});
	});

	describe("a project without an output directory", () => {
		it("gives the sources beside the entry point", () => {
			expect.assertions(1);

			const layout = { outDir: undefined, rootDir: "/repo/src" };

			expect(entrySourceCandidates("/repo/lib/index.js", layout)).toContain("/repo/lib/index.ts");
		});
	});
});
