import {
	arrowFunctionExpression,
	blockStatement,
	callExpression,
	classExpression,
	expressionStatement,
	functionExpression,
	identifier,
	memberExpression,
	privateIdentifier,
	propertyDefinition,
	stringLiteral,
	thisExpression
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { thisMemberNames } from "./this-member-names";

function thisMember(name: string): ReturnType<typeof memberExpression> {
	return memberExpression(thisExpression(), identifier(name));
}

describe(thisMemberNames, () => {
	it("collects the members read through this", () => {
		expect.assertions(1);

		const call = callExpression(identifier("inject"), [
			thisMember("token"),
			memberExpression(thisExpression(), privateIdentifier("options"))
		]);

		expect(thisMemberNames(call)).toStrictEqual(new Set(["token", "#options"]));
	});

	it("collects only the first member of a chain", () => {
		expect.assertions(1);

		expect(thisMemberNames(memberExpression(thisMember("store"), identifier("state")))).toStrictEqual(
			new Set(["store"])
		);
	});

	it("collects the reads of an arrow function, which shares this", () => {
		expect.assertions(1);

		expect(thisMemberNames(arrowFunctionExpression(thisMember("id")))).toStrictEqual(new Set(["id"]));
	});

	it("leaves out the reads of a nested function, which has its own this", () => {
		expect.assertions(1);

		const nested = functionExpression(blockStatement([expressionStatement(thisMember("id"))]));

		expect(thisMemberNames(callExpression(identifier("run"), [nested]))).toStrictEqual(new Set());
	});

	it("leaves out the reads of a nested class body, which has its own this", () => {
		expect.assertions(1);

		const nested = classExpression([propertyDefinition(identifier("copy"), { value: thisMember("id") })]);

		expect(thisMemberNames(callExpression(identifier("run"), [nested]))).toStrictEqual(new Set());
	});

	it("collects the reads of a nested class's superclass, evaluated with the outer this", () => {
		expect.assertions(1);

		const nested = { ...classExpression(), superClass: thisMember("Base") };

		expect(thisMemberNames(callExpression(identifier("run"), [nested]))).toStrictEqual(new Set(["Base"]));
	});

	it("leaves out a computed access", () => {
		expect.assertions(1);

		expect(
			thisMemberNames(memberExpression(thisExpression(), stringLiteral("id"), { computed: true }))
		).toStrictEqual(new Set());
	});
});
