import { lines } from "@gabroberge/oxlint-testing";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { componentContext } from "./component-context";

const INLINE = fileURLToPath(new URL("../../fixtures/workspace/app/inline.ts", import.meta.url));

const CODE = lines(
	'import { Component } from "@angular/core";',
	'@Component({ selector: "app-inline", template: `{{ label }}` })',
	"export class Inline {",
	'	protected readonly label = "inline";',
	"}"
);

describe(componentContext, { timeout: 60_000 }, () => {
	it("gives the context of the component of the code, with the code", () => {
		expect.assertions(2);

		const { code, context } = componentContext(CODE, INLINE);

		expect(context.component).toBe("Inline");
		expect(code).toBe(CODE);
	});

	it("throws for code without a component", () => {
		expect.assertions(1);

		expect(() => componentContext("export {};", INLINE)).toThrow("The project gives no context for a component");
	});
});
