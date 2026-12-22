import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { templateCalls } from "../template/template-calls";
import { callTexts } from "./call-texts";

describe(callTexts, () => {
	it("slices each call from its source", () => {
		expect.assertions(1);

		const source = "{{ a() }} {{ b(1) }}";

		expect(callTexts(source, templateCalls(parseTemplate(source, "component.ts").nodes))).toStrictEqual([
			"a()",
			"b(1)"
		]);
	});
});
