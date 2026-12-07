import { callExpression, identifier, memberExpression, spreadElement, stringLiteral } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { testTitleFromCall } from "./from-call";

describe(testTitleFromCall, () => {
	describe("titled call", () => {
		it("should return the it title argument", () => {
			expect.assertions(1);

			const titleNode = stringLiteral("returns false");
			const node = callExpression(identifier("it"), [titleNode]);

			expect(testTitleFromCall(node)).toStrictEqual({ callee: "it", title: titleNode });
		});

		it("should return the test title argument", () => {
			expect.assertions(1);

			const titleNode = stringLiteral("returns the fallback");
			const node = callExpression(identifier("test"), [titleNode]);

			expect(testTitleFromCall(node)).toStrictEqual({ callee: "test", title: titleNode });
		});

		it("should return the title of it.skip", () => {
			expect.assertions(1);

			const titleNode = stringLiteral("returns false");
			const node = callExpression(memberExpression(identifier("it"), identifier("skip")), [titleNode]);

			expect(testTitleFromCall(node)).toStrictEqual({ callee: "it", title: titleNode });
		});

		it("should return the title after a factory call", () => {
			expect.assertions(1);

			const titleNode = stringLiteral("handles %s");
			const factory = callExpression(memberExpression(identifier("it"), identifier("each")));
			const node = callExpression(factory, [titleNode]);

			expect(testTitleFromCall(node)).toStrictEqual({ callee: "it", title: titleNode });
		});
	});

	describe("call without a title", () => {
		it("should ignore a factory call", () => {
			expect.assertions(1);

			const factory = callExpression(memberExpression(identifier("it"), identifier("each")));

			expect(testTitleFromCall(factory)).toBeNull();
		});

		it("should ignore describe", () => {
			expect.assertions(1);

			expect(
				testTitleFromCall(callExpression(identifier("describe"), [stringLiteral("invalid value")]))
			).toBeNull();
		});

		it("should ignore a call with no arguments", () => {
			expect.assertions(1);

			expect(testTitleFromCall(callExpression(identifier("it")))).toBeNull();
		});

		it("should ignore a spread first argument", () => {
			expect.assertions(1);

			const node = callExpression(identifier("it"), [spreadElement(identifier("titles"))]);

			expect(testTitleFromCall(node)).toBeNull();
		});
	});
});
