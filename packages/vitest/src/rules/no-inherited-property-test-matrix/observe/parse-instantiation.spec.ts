import {
	callExpression,
	identifier,
	memberExpression,
	objectExpression,
	property,
	spreadElement,
	tsTypeReference
} from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { parseInstantiation } from "./parse-instantiation";

const input = identifier("input");

function metatype(name: string): ESTree.ObjectExpression {
	return objectExpression([property(identifier("metatype"), identifier(name))]);
}

function plainToInstance(args: ESTree.Argument[]): ESTree.CallExpression {
	return callExpression(identifier("plainToInstance"), args);
}

function transform(args: ESTree.Argument[]): ESTree.CallExpression {
	return callExpression(memberExpression(identifier("pipe"), identifier("transform")), args);
}

function withTypeArgument(call: ESTree.CallExpression, name: string): ESTree.CallExpression {
	return {
		...call,
		typeArguments: { params: [tsTypeReference(name)], type: "TSTypeParameterInstantiation" }
	} as unknown as ESTree.CallExpression;
}

describe(parseInstantiation, () => {
	it("should return null for a call that is not an instantiation", () => {
		expect.assertions(1);

		expect(parseInstantiation(callExpression(identifier("build"), [identifier("BaseDto"), input]))).toBeNull();
	});

	describe("plainToInstance", () => {
		it("should read the class and the input", () => {
			expect.assertions(1);

			expect(parseInstantiation(plainToInstance([identifier("BaseDto"), input]))).toStrictEqual({
				className: "BaseDto",
				input
			});
		});

		it("should read a member call", () => {
			expect.assertions(1);

			const call = callExpression(memberExpression(identifier("transformer"), identifier("plainToClass")), [
				identifier("BaseDto"),
				input
			]);

			expect(parseInstantiation(call)).toStrictEqual({ className: "BaseDto", input });
		});

		it("should accept a matching type argument", () => {
			expect.assertions(1);

			const call = withTypeArgument(plainToInstance([identifier("BaseDto"), input]), "BaseDto");

			expect(parseInstantiation(call)).toStrictEqual({ className: "BaseDto", input });
		});

		it.each([
			["the class is missing", plainToInstance([])],
			["the input is missing", plainToInstance([identifier("BaseDto")])],
			["the class is spread", plainToInstance([spreadElement(identifier("args")), input])],
			["the input is spread", plainToInstance([identifier("BaseDto"), spreadElement(identifier("inputs"))])],
			["the class is not an identifier", plainToInstance([callExpression(identifier("pick")), input])],
			[
				"the type argument names another class",
				withTypeArgument(plainToInstance([identifier("BaseDto"), input]), "OtherDto")
			]
		])("should return null when %s", (_case, call) => {
			expect.assertions(1);

			expect(parseInstantiation(call)).toBeNull();
		});
	});

	describe("transform", () => {
		it("should read an input without a class", () => {
			expect.assertions(1);

			expect(parseInstantiation(transform([input]))).toStrictEqual({ className: null, input });
		});

		it("should read the class from the type argument", () => {
			expect.assertions(1);

			expect(parseInstantiation(withTypeArgument(transform([input]), "BaseDto"))).toStrictEqual({
				className: "BaseDto",
				input
			});
		});

		it("should read the class from the metatype option", () => {
			expect.assertions(1);

			expect(parseInstantiation(transform([input, metatype("BaseDto")]))).toStrictEqual({
				className: "BaseDto",
				input
			});
		});

		it("should accept a metatype that matches the type argument", () => {
			expect.assertions(1);

			const call = withTypeArgument(transform([input, metatype("BaseDto")]), "BaseDto");

			expect(parseInstantiation(call)).toStrictEqual({ className: "BaseDto", input });
		});

		it.each([
			["the input is missing", transform([])],
			["the input is spread", transform([spreadElement(identifier("inputs"))])],
			["the options are not an object", transform([input, identifier("options")])],
			[
				"the metatype names another class than the type argument",
				withTypeArgument(transform([input, metatype("OtherDto")]), "BaseDto")
			]
		])("should return null when %s", (_case, call) => {
			expect.assertions(1);

			expect(parseInstantiation(call)).toBeNull();
		});
	});
});
