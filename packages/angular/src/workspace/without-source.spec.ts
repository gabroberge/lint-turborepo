import { ASTWithSource, parseTemplate, TmplAstForLoopBlock } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { withoutSource } from "./without-source";

/** The `track` expression of the `@for` of `template`, as Angular parses it. */
function trackOf(template: string): ASTWithSource {
	const [block] = parseTemplate(template, "component.ts").nodes;

	if (!(block instanceof TmplAstForLoopBlock) || !(block.trackBy instanceof ASTWithSource)) {
		throw new TypeError(`No track expression in ${template}`);
	}

	return block.trackBy;
}

describe(withoutSource, () => {
	it("gives the expression that Angular wraps with its source", () => {
		expect.assertions(1);

		const track = trackOf("@for (a of as; track a.id) {}");

		expect(withoutSource(track)).toBe(track.ast);
	});

	it("gives an expression that is not wrapped as it is", () => {
		expect.assertions(1);

		const { ast } = trackOf("@for (a of as; track a.id) {}");

		expect(withoutSource(ast)).toBe(ast);
	});
});
