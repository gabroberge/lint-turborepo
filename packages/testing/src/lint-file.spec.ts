import type { Rule } from "@oxlint/plugins";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import type { FileTree } from "./file-tree";
import { createFileTree } from "./file-tree";
import { lintFile } from "./lint-file";
import { singleRuleConfig } from "./single-rule-config";

const reportFilename: Rule = {
	create(context) {
		return {
			Program(node) {
				context.report({ message: context.filename, node });
			}
		};
	}
};

const config = [singleRuleConfig("test", "report-filename", reportFilename, "error")];

describe(lintFile, () => {
	let tree: FileTree;

	beforeEach(() => {
		tree = createFileTree({ "src/file.ts": "export const value: number = 1;\n" });
	});

	afterEach(() => {
		tree.remove();
	});

	it("lints the file's content under its absolute path, outside the working directory", () => {
		expect.assertions(1);

		expect(lintFile(tree.path("src/file.ts"), config)).toMatchObject([
			{ message: tree.path("src/file.ts"), ruleId: "test/report-filename" }
		]);
	});
});
