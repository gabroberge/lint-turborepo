import type { Context } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { lint } from "./lint";

/** A context for the file `filename`, read from `physicalFilename`, without type information. */
function contextFor(filename: string, physicalFilename: string = filename): Context {
	return { filename, physicalFilename, sourceCode: { parserServices: {} } } as unknown as Context;
}

describe(lint, () => {
	it("lints a template file on its own", () => {
		expect.assertions(1);

		expect(Object.keys(lint(contextFor("/app/card.html")))).toStrictEqual(["Program"]);
	});

	it("lints a component file with type information", () => {
		expect.assertions(1);

		expect(() => lint(contextFor("/app/card.ts"))).toThrow("needs type information");
	});

	it("skips a file a processor extracted from a component file", () => {
		expect.assertions(1);

		expect(
			lint(contextFor("/app/card.ts/1_inline-template-card.ts-1.component.html", "/app/card.ts"))
		).toStrictEqual({});
	});
});
