import { TmplAstElement } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { inlineContext } from "./inline-context";

describe(inlineContext, { timeout: 60_000 }, () => {
	it("gives the context of the component of the fixture project, with its imports and template", () => {
		expect.assertions(2);

		const context = inlineContext("Tip", "<p appTip></p>");
		const [element] = context.nodes;

		expect(context.component).toBe("AppComponent");
		expect(element instanceof TmplAstElement && context.appliedDirectives(element)).toHaveLength(1);
	});
});
