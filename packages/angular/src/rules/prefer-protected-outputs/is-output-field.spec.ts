import {
	callExpression,
	identifier,
	propertyDefinition,
	tsTypeAnnotation,
	tsTypeReference
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { isOutputField } from "./is-output-field";

const key = identifier("field");

const outputCall = callExpression(identifier("output"));

describe(isOutputField, () => {
	it("should recognize an output() initializer", () => {
		expect.assertions(1);

		expect(isOutputField(propertyDefinition(key, { value: outputCall }))).toBe(true);
	});

	it("should recognize an OutputEmitterRef annotation", () => {
		expect.assertions(1);

		const typeAnnotation = tsTypeAnnotation(tsTypeReference("OutputEmitterRef"));

		expect(isOutputField(propertyDefinition(key, { typeAnnotation }))).toBe(true);
	});

	it("should recognize a public output field", () => {
		expect.assertions(1);

		expect(isOutputField(propertyDefinition(key, { accessibility: "public", value: outputCall }))).toBe(true);
	});

	it("should reject a protected output field", () => {
		expect.assertions(1);

		expect(isOutputField(propertyDefinition(key, { accessibility: "protected", value: outputCall }))).toBe(false);
	});

	it("should reject an unrelated field", () => {
		expect.assertions(1);

		expect(isOutputField(propertyDefinition(key, { value: identifier("value") }))).toBe(false);
	});
});
