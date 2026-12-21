import { describe, expect, it } from "vitest";

import { recordingContext } from "./recording-context";

describe(recordingContext, () => {
	it("records each report, in order", () => {
		expect.assertions(1);

		const { context, reports } = recordingContext();

		context.report({ message: "first", node: {} as never });
		context.report({ message: "second", node: {} as never });

		expect(reports).toStrictEqual([
			{ message: "first", node: {} },
			{ message: "second", node: {} }
		]);
	});

	it("exposes the given source code", () => {
		expect.assertions(1);

		const sourceCode = { text: "const a = 1;" };

		expect(recordingContext(sourceCode).context.sourceCode).toBe(sourceCode);
	});
});
