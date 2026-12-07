import { describe, expect, it } from "vitest";

import { staticBlock } from "./static-block";

describe(staticBlock, () => {
	it("builds an empty static block by default", () => {
		expect.assertions(1);

		expect(staticBlock()).toStrictEqual({ body: [], type: "StaticBlock" });
	});
});
