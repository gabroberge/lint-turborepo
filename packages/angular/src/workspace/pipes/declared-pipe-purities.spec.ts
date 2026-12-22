import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { declaredPipePurities } from "./declared-pipe-purities";

/** A class of a partially compiled library, whose pipe definition holds `properties`. */
function declaredPipe(className: string, properties: string): string {
	return lines(
		`class ${className} {`,
		`	static ɵpipe = i0.ɵɵngDeclarePipe({ minVersion: "14.0.0", ngImport: i0, type: ${className}, ${properties} });`,
		"}"
	);
}

describe(declaredPipePurities, () => {
	it.each([
		["a definition that sets pure to false", 'name: "poll", pure: false', false],
		["a definition that sets pure to true", 'name: "poll", pure: true', true],
		["a definition without pure", 'name: "poll"', true],
		["a minified false", 'name: "poll", pure: !1', false],
		["a minified true", 'name: "poll", pure: !0', true]
	])("reads the purity of %s", (_name, properties, expected) => {
		expect.assertions(1);

		expect([...declaredPipePurities(declaredPipe("PollPipe", properties))]).toStrictEqual([["PollPipe", expected]]);
	});

	it("reads a fully compiled definition", () => {
		expect.assertions(1);

		const text = 'PollPipe.ɵpipe = ɵɵdefinePipe({ name: "poll", type: PollPipe, pure: false });';

		expect([...declaredPipePurities(text)]).toStrictEqual([["PollPipe", false]]);
	});

	it("reads each pipe of the text", () => {
		expect.assertions(1);

		const text = lines(declaredPipe("PollPipe", "pure: false"), declaredPipe("LabelPipe", 'name: "label"'));

		expect([...declaredPipePurities(text)]).toStrictEqual([
			["PollPipe", false],
			["LabelPipe", true]
		]);
	});

	it.each([
		["a purity that is not a literal", declaredPipe("PollPipe", "pure: PURE")],
		["a definition that is not an object literal", "PollPipe.ɵpipe = i0.ɵɵngDeclarePipe(definition);"],
		["a definition without a class", 'i0.ɵɵngDeclarePipe({ name: "poll", pure: false });'],
		["another call", "i0.ɵɵngDeclareDirective({ type: PollDirective, pure: false });"],
		["a text without a pipe", "export const answer = 42;"]
	])("leaves out %s", (_name, text) => {
		expect.assertions(1);

		expect([...declaredPipePurities(text)]).toStrictEqual([]);
	});
});
