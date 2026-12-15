import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree, lines, nextTurn } from "@gabroberge/oxlint-testing";
import { rmSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { analysisFor, createFileAnalysis } from "../analysis";
import { encapsulationViolations } from "./encapsulation-violations";

describe(encapsulationViolations, () => {
	let tree: FileTree;

	beforeEach(() => {
		tree = createFileTree({
			"src/app/main.ts": "",
			"src/customers/index.ts": "",
			"src/customers/internal/repository.ts": "",
			"tsconfig.json": "{}"
		});
	});

	afterEach(() => {
		tree.remove();
	});

	it("maps each breaking import, by its last text, to the module it reaches into", () => {
		expect.assertions(1);

		const content = lines(
			'import "../customers";',
			'import "../customers/internal/repository";',
			'import "../customers/internal/repository.ts";'
		);

		expect(encapsulationViolations(createFileAnalysis(tree.path("src/app/main.ts"), content))).toStrictEqual(
			new Map([["../customers/internal/repository.ts", { hasBarrel: true, path: tree.path("src/customers") }]])
		);
	});

	describe("barrel removed after a lint in the same process", () => {
		const content = lines('import "../customers/internal/repository";');

		beforeEach(() => {
			encapsulationViolations(analysisFor(tree.path("src/app/main.ts"), content));
			rmSync(tree.path("src/customers/index.ts"));
		});

		it("no longer reports the import in the next turn", async () => {
			expect.assertions(1);

			await nextTurn();

			expect(encapsulationViolations(analysisFor(tree.path("src/app/main.ts"), content))).toStrictEqual(
				new Map()
			);
		});
	});
});
