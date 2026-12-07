import {
	arrowFunctionExpression,
	blockStatement,
	callExpression,
	expressionStatement,
	identifier,
	memberExpression,
	stringLiteral
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { functionNode } from "../testing/function-node";
import { wiringArrow } from "../testing/wiring-arrow";
import { recordExecutableTest } from "./record-executable-test";

describe(recordExecutableTest, () => {
	it("should record an executable wiring test", () => {
		expect.assertions(1);

		const node = callExpression(identifier("it"), [stringLiteral("is defined"), wiringArrow()]);
		const statement = expressionStatement(node);
		const suite = functionNode();

		expect(recordExecutableTest(node, suite, statement)).toStrictEqual({
			node,
			statement,
			suite,
			wiring: true
		});
	});

	it("should ignore a todo declaration", () => {
		expect.assertions(1);

		const callee = memberExpression(identifier("it"), identifier("todo"));
		const node = callExpression(callee, [stringLiteral("returns the result")]);

		expect(recordExecutableTest(node, functionNode(), null)).toBeNull();
	});

	it("should classify a behavioral body as not wiring", () => {
		expect.assertions(1);

		const body = blockStatement([expressionStatement(callExpression(identifier("worker")))]);
		const node = callExpression(identifier("it"), [stringLiteral("runs"), arrowFunctionExpression(body)]);

		expect(recordExecutableTest(node, functionNode(), null)?.wiring).toBe(false);
	});
});
