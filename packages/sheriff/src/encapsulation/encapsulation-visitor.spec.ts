import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree, lineMessages, lines, lintFile, singleRuleConfig } from "@gabroberge/oxlint-testing";
import type { Rule } from "@oxlint/plugins";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { sheriffMessages } from "../rule";
import { encapsulationVisitor } from "./encapsulation-visitor";

const rule: Rule = {
	create(context) {
		return encapsulationVisitor(
			context,
			"Test Rule",
			(importCommand, module) => `${importCommand} -> ${module.path}`
		);
	},
	meta: { messages: sheriffMessages }
};

describe(encapsulationVisitor, () => {
	let tree: FileTree;

	beforeEach(() => {
		tree = createFileTree({
			"src/customers/index.ts": "export const customer = 1;",
			"src/customers/internal/repository.ts": "export const repository = 1;",
			"src/shop/main.ts": lines(
				'import { customer } from "../customers";',
				'import { repository } from "../customers/internal/repository";',
				'import "./missing";'
			),
			"tsconfig.json": "{}"
		});
	});

	afterEach(() => {
		tree.remove();
	});

	it("reports an encapsulation break with the rule's message, and an unresolvable import with its own", () => {
		expect.assertions(1);

		const messages = lintFile(tree.path("src/shop/main.ts"), [singleRuleConfig("test", "rule", rule, "error")]);

		expect(lineMessages(messages)).toStrictEqual([
			{ line: 2, message: `../customers/internal/repository -> ${tree.path("src/customers")}` },
			{ line: 3, message: "import ./missing cannot be resolved" }
		]);
	});
});
