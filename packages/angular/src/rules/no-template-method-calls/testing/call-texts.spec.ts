import { Binary, Call } from "@angular/compiler";
import { instanceOf } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { parseBinding } from "../template/parse-binding";
import { callTexts } from "./call-texts";

describe(callTexts, () => {
	it("slices each call from its source", () => {
		expect.assertions(1);

		const source = "a() + b(1)";
		const binary = instanceOf(parseBinding(source, "expression.ts").ast, Binary);

		expect(callTexts(source, [instanceOf(binary.left, Call), instanceOf(binary.right, Call)])).toStrictEqual([
			"a()",
			"b(1)"
		]);
	});
});
