import { describe, expect, it } from "vitest";

import { importableDirective } from "./importable-directive";

describe(importableDirective, () => {
	it("gives a standalone directive without NgModules", () => {
		expect.assertions(2);

		const directive = importableDirective("Tip", "[appTip]");

		expect(directive).toMatchObject({ name: "Tip", ngModules: [], selector: "[appTip]", standalone: true });
		expect(directive.declaration.name?.text).toBe("Tip");
	});

	it("gives a directive of the NgModules that export it", () => {
		expect.assertions(1);

		expect(importableDirective("Hint", "[appHint]", ["HintModule"])).toMatchObject({
			ngModules: ["HintModule"],
			standalone: false
		});
	});

	it("gives each directive a declaration of its own", () => {
		expect.assertions(1);

		expect(importableDirective("Tip", "[appTip]").declaration).not.toBe(
			importableDirective("Tip", "[appTip]").declaration
		);
	});
});
