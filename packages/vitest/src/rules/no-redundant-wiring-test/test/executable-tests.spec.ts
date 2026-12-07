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
import { createExecutableTests } from "./executable-tests";

describe(createExecutableTests, () => {
	it("should record an executable wiring test", () => {
		expect.assertions(1);

		const tests = createExecutableTests();
		const node = callExpression(identifier("it"), [stringLiteral("is defined"), wiringArrow()]);
		const statement = expressionStatement(node);
		const suite = functionNode();
		tests.visitors.ExpressionStatement?.(statement);
		tests.record(node, suite);

		expect(tests.recorded()).toStrictEqual([
			{
				node,
				statement,
				suite,
				wiring: true
			}
		]);
	});

	it("should ignore a todo declaration", () => {
		expect.assertions(1);

		const tests = createExecutableTests();
		const callee = memberExpression(identifier("it"), identifier("todo"));
		const node = callExpression(callee, [stringLiteral("returns the result")]);
		tests.record(node, functionNode());

		expect(tests.recorded()).toStrictEqual([]);
	});

	it("should classify a behavioral body as not wiring", () => {
		expect.assertions(1);

		const tests = createExecutableTests();
		const body = blockStatement([expressionStatement(callExpression(identifier("worker")))]);
		const node = callExpression(identifier("it"), [stringLiteral("runs"), arrowFunctionExpression(body)]);
		tests.record(node, functionNode());

		expect(tests.recorded()[0]?.wiring).toBe(false);
	});
});
