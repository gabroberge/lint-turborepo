import {
	callExpression,
	identifier,
	memberExpression,
	parenthesizedExpression,
	propertyDefinition,
	tsParenthesizedType,
	tsTypeAnnotation,
	tsTypeReference
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { isResourceField } from "./is-resource-field";

const key = identifier("field");

describe(isResourceField, () => {
	it("should recognize a resource() initializer", () => {
		expect.assertions(1);

		expect(isResourceField(propertyDefinition(key, { value: callExpression(identifier("resource")) }))).toBe(true);
	});

	it("should recognize an rxResource() initializer", () => {
		expect.assertions(1);

		expect(isResourceField(propertyDefinition(key, { value: callExpression(identifier("rxResource")) }))).toBe(
			true
		);
	});

	it("should unwrap a parenthesized resource() initializer", () => {
		expect.assertions(1);

		const value = parenthesizedExpression(callExpression(identifier("resource")));

		expect(isResourceField(propertyDefinition(key, { value }))).toBe(true);
	});

	it("should recognize a ResourceRef annotation", () => {
		expect.assertions(1);

		const typeAnnotation = tsTypeAnnotation(tsTypeReference("ResourceRef"));

		expect(isResourceField(propertyDefinition(key, { typeAnnotation }))).toBe(true);
	});

	it("should unwrap a parenthesized ResourceRef annotation", () => {
		expect.assertions(1);

		const typeAnnotation = tsTypeAnnotation(tsParenthesizedType(tsTypeReference("ResourceRef")));

		expect(isResourceField(propertyDefinition(key, { typeAnnotation }))).toBe(true);
	});

	it("should reject a readonly resource field", () => {
		expect.assertions(1);

		const field = propertyDefinition(key, { readonly: true, value: callExpression(identifier("resource")) });

		expect(isResourceField(field)).toBe(false);
	});

	it("should reject a member callee such as core.resource", () => {
		expect.assertions(1);

		const value = callExpression(memberExpression(identifier("core"), identifier("resource")));

		expect(isResourceField(propertyDefinition(key, { value }))).toBe(false);
	});

	it("should reject an unrelated field", () => {
		expect.assertions(1);

		expect(isResourceField(propertyDefinition(key, { value: identifier("value") }))).toBe(false);
	});
});
