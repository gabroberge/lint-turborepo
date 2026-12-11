import {
	arrayExpression,
	arrowFunctionExpression,
	blockStatement,
	callExpression,
	expressionStatement,
	identifier,
	memberExpression,
	stringLiteral,
	withParents
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { enclosingDescribeCallbacks } from "./enclosing-describe-callbacks";

describe(enclosingDescribeCallbacks, () => {
	it("should return nothing outside any describe", () => {
		expect.assertions(1);

		const target = identifier("target");
		withParents(blockStatement([expressionStatement(target)]));

		expect(enclosingDescribeCallbacks(target)).toStrictEqual([]);
	});

	it("should list nested describes from the innermost, with their calls", () => {
		expect.assertions(1);

		const target = identifier("target");
		const inner = arrowFunctionExpression(target);
		const innerCall = callExpression(identifier("describe"), [stringLiteral("inner"), inner]);
		const outer = arrowFunctionExpression(blockStatement([expressionStatement(innerCall)]));
		const outerCall = withParents(callExpression(identifier("describe"), [stringLiteral("outer"), outer]));

		expect(enclosingDescribeCallbacks(target)).toStrictEqual([
			{ call: innerCall, callback: inner },
			{ call: outerCall, callback: outer }
		]);
	});

	it("should skip a helper function inside a describe", () => {
		expect.assertions(1);

		const target = identifier("target");
		const suite = arrowFunctionExpression(blockStatement([expressionStatement(arrowFunctionExpression(target))]));
		const call = withParents(callExpression(identifier("describe"), [stringLiteral("suite"), suite]));

		expect(enclosingDescribeCallbacks(target)).toStrictEqual([{ call, callback: suite }]);
	});

	it("should keep a describe declared inside a helper", () => {
		expect.assertions(1);

		const target = identifier("target");
		const suite = arrowFunctionExpression(target);
		const call = callExpression(identifier("describe"), [stringLiteral("suite"), suite]);
		withParents(arrowFunctionExpression(blockStatement([expressionStatement(call)])));

		expect(enclosingDescribeCallbacks(target)).toStrictEqual([{ call, callback: suite }]);
	});

	it("should skip the callback of a call that is not a describe", () => {
		expect.assertions(1);

		const target = identifier("target");
		withParents(callExpression(identifier("beforeAll"), [arrowFunctionExpression(target)]));

		expect(enclosingDescribeCallbacks(target)).toStrictEqual([]);
	});

	it("should count a suite declared through a describe factory", () => {
		expect.assertions(1);

		const target = identifier("target");
		const suite = arrowFunctionExpression(target);
		const factory = callExpression(memberExpression(identifier("describe"), identifier("each")), [
			arrayExpression([])
		]);
		const call = withParents(callExpression(factory, [stringLiteral("case %s"), suite]));

		expect(enclosingDescribeCallbacks(target)).toStrictEqual([{ call, callback: suite }]);
	});
});
