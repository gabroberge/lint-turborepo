import { tsParenthesizedType, tsTypeAnnotation, tsTypeReference } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { annotatedTypeName } from "./annotated-type-name";

describe(annotatedTypeName, () => {
	it("should name the referenced type", () => {
		expect.assertions(1);

		expect(annotatedTypeName({ typeAnnotation: tsTypeAnnotation(tsTypeReference("Foo")) })).toBe("Foo");
	});

	it("should look through parentheses", () => {
		expect.assertions(1);

		const annotation = tsTypeAnnotation(tsParenthesizedType(tsTypeReference("Foo")));

		expect(annotatedTypeName({ typeAnnotation: annotation })).toBe("Foo");
	});

	it("should return null without an annotation", () => {
		expect.assertions(2);

		expect(annotatedTypeName({ typeAnnotation: null })).toBeNull();
		expect(annotatedTypeName({})).toBeNull();
	});

	it("should return null for a type that is not a reference", () => {
		expect.assertions(1);

		const keyword = { type: "TSStringKeyword" } as unknown as ESTree.TSType;

		expect(annotatedTypeName({ typeAnnotation: tsTypeAnnotation(keyword) })).toBeNull();
	});
});
