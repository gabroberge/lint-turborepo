import { arrowFunctionExpression } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { describeCall } from "../../../testing/describe-call";
import { itCall } from "../../../testing/it-call";
import { createOutermostSuite } from "./outermost-suite";

describe(createOutermostSuite, () => {
	it("should have no suite before a describe is entered", () => {
		expect.assertions(1);

		const suite = createOutermostSuite();

		expect(suite.outermost()).toBeNull();
	});

	it("should treat the first entered describe as the suite", () => {
		expect.assertions(1);

		const suite = createOutermostSuite();
		const body = arrowFunctionExpression();
		suite.note(describeCall(body));
		suite.enterFunction(body);

		expect(suite.outermost()).toBe(body);
	});

	it("should keep the outermost describe when a nested describe is entered", () => {
		expect.assertions(1);

		const suite = createOutermostSuite();
		const outer = arrowFunctionExpression();
		const inner = arrowFunctionExpression();
		suite.note(describeCall(outer));
		suite.enterFunction(outer);
		suite.note(describeCall(inner));
		suite.enterFunction(inner);

		expect(suite.outermost()).toBe(outer);
	});

	it("should keep the outermost describe after a nested describe exits", () => {
		expect.assertions(1);

		const suite = createOutermostSuite();
		const outer = arrowFunctionExpression();
		const inner = arrowFunctionExpression();
		suite.note(describeCall(outer));
		suite.enterFunction(outer);
		suite.note(describeCall(inner));
		suite.enterFunction(inner);
		suite.exitFunction(inner);

		expect(suite.outermost()).toBe(outer);
	});

	it("should treat a later top-level describe as a different suite", () => {
		expect.assertions(2);

		const suite = createOutermostSuite();
		const first = arrowFunctionExpression();
		const second = arrowFunctionExpression();
		suite.note(describeCall(first));
		suite.enterFunction(first);
		suite.exitFunction(first);
		suite.note(describeCall(second));
		suite.enterFunction(second);

		expect(suite.outermost()).toBe(second);
		expect(suite.outermost()).not.toBe(first);
	});

	it("should ignore a function that is not a describe callback", () => {
		expect.assertions(1);

		const suite = createOutermostSuite();
		const helper = arrowFunctionExpression();
		suite.enterFunction(helper);

		expect(suite.outermost()).toBeNull();
	});

	it("should ignore a call that is not a describe", () => {
		expect.assertions(1);

		const suite = createOutermostSuite();
		const body = arrowFunctionExpression();
		suite.note(itCall(body));
		suite.enterFunction(body);

		expect(suite.outermost()).toBeNull();
	});
});
