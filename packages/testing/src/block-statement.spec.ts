import { describe, expect, it } from "vitest";

import { blockStatement } from "./block-statement";
import { expressionStatement } from "./expression-statement";
import { identifier } from "./identifier";

describe(blockStatement, () => {
	it("builds an empty block by default", () => {
		expect.assertions(1);

		expect(blockStatement()).toStrictEqual({ body: [], type: "BlockStatement" });
	});

	it("keeps the statements", () => {
		expect.assertions(1);

		const statement = expressionStatement(identifier("value"));

		expect(blockStatement([statement]).body).toStrictEqual([statement]);
	});
});
