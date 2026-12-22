import { recordingContext } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { spanLocation } from "./span-location";

describe(spanLocation, () => {
	it("gives the positions of the start and the end of the span in the linted file", () => {
		expect.assertions(1);

		const { context } = recordingContext({ getLocFromIndex: (index: number) => ({ column: index, line: 1 }) });

		expect(spanLocation(context.sourceCode, { end: 14, start: 6 })).toStrictEqual({
			end: { column: 14, line: 1 },
			start: { column: 6, line: 1 }
		});
	});
});
