import { withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";

import { packagePipePurities } from "./package-pipe-purities";

const MANIFEST = JSON.stringify({
	exports: {
		".": { default: "./fesm2022/library.mjs" },
		"./testing": { default: "./fesm2022/testing.mjs" }
	}
});

/** A compiled pipe class, with `pure` as the purity of its definition. */
function compiledPipe(className: string, pure: boolean): string {
	return `class ${className} { static ɵpipe = i0.ɵɵngDeclarePipe({ type: ${className}, pure: ${String(pure)} }); }`;
}

/** The pipe purities of a package whose scripts are `scripts`, each keyed by its name in `fesm2022`. */
function puritiesOf(scripts: Readonly<Record<string, string>>): [string, boolean | null][] {
	const files = Object.fromEntries(Object.entries(scripts).map(([name, text]) => [`fesm2022/${name}`, text]));

	return withTemporaryDirectory(tmpdir(), { ...files, "package.json": MANIFEST }, (directory) => [
		...packagePipePurities(directory)
	]);
}

describe(packagePipePurities, () => {
	it("gives the purity of the pipes of an entry point", () => {
		expect.assertions(1);

		expect(puritiesOf({ "library.mjs": compiledPipe("PollPipe", false) })).toStrictEqual([["PollPipe", false]]);
	});

	it("gives the purity of the pipes of a chunk next to the entry points", () => {
		expect.assertions(1);

		const purities = puritiesOf({ "_chunk.mjs": compiledPipe("LabelPipe", true), "library.mjs": "" });

		expect(purities).toStrictEqual([["LabelPipe", true]]);
	});

	it("gives once a pipe that two scripts define alike", () => {
		expect.assertions(1);

		const purities = puritiesOf({
			"library.mjs": compiledPipe("PollPipe", false),
			"testing.mjs": compiledPipe("PollPipe", false)
		});

		expect(purities).toStrictEqual([["PollPipe", false]]);
	});

	it("gives no purity for a class name that two pipes of different purities share", () => {
		expect.assertions(1);

		const purities = puritiesOf({
			"library.mjs": compiledPipe("PollPipe", false),
			"testing.mjs": compiledPipe("PollPipe", true)
		});

		expect(purities).toStrictEqual([["PollPipe", null]]);
	});

	it("gives nothing for a package without pipes", () => {
		expect.assertions(1);

		expect(puritiesOf({ "library.mjs": "export const answer = 42;" })).toStrictEqual([]);
	});
});
